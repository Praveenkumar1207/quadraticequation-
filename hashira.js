// Shamir's Secret Sharing - Read from JSON file and print constant

const fs = require('fs');

// Enhanced decode function that handles large numbers
function decode(base, value) {
    const baseNum = parseInt(base);
    const valueStr = value.toString();
    
    try {
        const result = parseInt(valueStr, baseNum);
        if (result === Infinity || !Number.isSafeInteger(result)) {
            return decodeBigInt(baseNum, valueStr);
        }
        return result;
    } catch (e) {
        return decodeBigInt(baseNum, valueStr);
    }
}

// BigInt-based decode for very large numbers
function decodeBigInt(base, value) {
    let result = 0n;
    const baseNum = BigInt(base);
    
    for (let i = 0; i < value.length; i++) {
        const char = value[i];
        let digit;
        
        if (char >= '0' && char <= '9') {
            digit = parseInt(char);
        } else if (char >= 'a' && char <= 'z') {
            digit = char.charCodeAt(0) - 'a'.charCodeAt(0) + 10;
        } else if (char >= 'A' && char <= 'Z') {
            digit = char.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        } else {
            throw new Error(`Invalid character '${char}' in value '${value}'`);
        }
        
        if (digit >= base) {
            throw new Error(`Digit ${digit} is invalid for base ${base}`);
        }
        
        result = result * baseNum + BigInt(digit);
    }
    
    return result;
}

// Lagrange interpolation with BigInt support
function lagrangeInterpolation(points, targetX = 0n) {
    let result = 0n;
    const k = points.length;
    
    for (let i = 0; i < k; i++) {
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                numerator *= (targetX - points[j].x);
                denominator *= (points[i].x - points[j].x);
            }
        }
        
        const term = (points[i].y * numerator) / denominator;
        result += term;
    }
    
    return result;
}

// Regular Lagrange interpolation for smaller numbers
function lagrangeInterpolationRegular(points, targetX = 0) {
    let result = 0;
    const k = points.length;
    
    for (let i = 0; i < k; i++) {
        let numerator = 1;
        let denominator = 1;
        
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                numerator *= (targetX - points[j].x);
                denominator *= (points[i].x - points[j].x);
            }
        }
        
        const term = points[i].y * (numerator / denominator);
        result += term;
    }
    
    return result;
}

function extractConstant(data) {
    const k = data.keys.k;
    
    // Collect points
    let points = [];
    for (let key in data) {
        if (key === 'keys') continue;
        if (points.length >= k) break;
        
        const x = parseInt(key);
        const base = parseInt(data[key].base);
        const y = decode(base, data[key].value);
        
        points.push({ x, y });
    }
    
    // Check if we have large numbers
    const hasLargeNumbers = points.some(p => typeof p.y === 'bigint' || !Number.isSafeInteger(p.y));
    
    if (hasLargeNumbers) {
        const bigIntPoints = points.map(p => ({
            x: BigInt(p.x),
            y: typeof p.y === 'bigint' ? p.y : BigInt(p.y)
        }));
        
        return lagrangeInterpolation(bigIntPoints).toString();
    } else {
        return Math.round(lagrangeInterpolationRegular(points)).toString();
    }
}

// Main function to read JSON and process
function main() {
    try {
        // Read JSON file (replace 'input.json' with your file name)
        const jsonData = fs.readFileSync('input.json', 'utf8');
        const testCase = JSON.parse(jsonData);
        
        // Extract and print only the constant (secret)
        const secret = extractConstant(testCase);
        console.log(secret);
        
    } catch (error) {
        console.error("Error:", error.message);
    }
}

// Run the program
main();