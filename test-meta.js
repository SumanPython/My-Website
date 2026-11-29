const fs = require('fs');
const path = require('path');

const ROOT_DIR = __dirname;
const descriptions = new Map();
let totalFiles = 0;
let missingMeta = 0;

function scanDir(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            if (!file.startsWith('.') && file !== 'node_modules') {
                scanDir(filePath);
            }
        } else if (file.endsWith('.html')) {
            totalFiles++;
            const content = fs.readFileSync(filePath, 'utf8');
            const match = content.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
            
            const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');

            if (!match) {
                console.log(`❌ Missing Meta Description: ${relPath}`);
                missingMeta++;
                return;
            }

            const desc = match[1].trim();
            if (descriptions.has(desc)) {
                console.log(`⚠️ Duplicate Description Found!`);
                console.log(`   - File A: ${descriptions.get(desc)}`);
                console.log(`   - File B: ${relPath}`);
                console.log(`   - Text: "${desc}"\n`);
            } else {
                descriptions.set(desc, relPath);
            }
        }
    });
}

console.log('🔍 Scanning all HTML files for meta descriptions...\n');
scanDir(ROOT_DIR);

console.log('-------------------------------------------');
console.log(`📊 Scan Complete:`);
console.log(`   Total HTML Files Scanned: ${totalFiles}`);
console.log(`   Missing Meta Descriptions: ${missingMeta}`);
console.log(`   Unique Descriptions: ${descriptions.size}`);
if (missingMeta === 0 && descriptions.size === totalFiles) {
    console.log('✅ All files have 100% unique meta descriptions!');
}
console.log('-------------------------------------------');