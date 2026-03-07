const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, 'frontend/src');

function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);

    arrayOfFiles = arrayOfFiles || [];

    files.forEach(function (file) {
        if (fs.statSync(dirPath + "/" + file).isDirectory()) {
            arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
        } else {
            arrayOfFiles.push(path.join(dirPath, "/", file));
        }
    });

    return arrayOfFiles;
}

const allFiles = getAllFiles(srcDir);
const realNames = {};
allFiles.forEach(f => {
    realNames[f.toLowerCase()] = f;
});

let mismatchFound = false;

allFiles.filter(f => f.endsWith('.js') || f.endsWith('.jsx')).forEach(file => {
    const code = fs.readFileSync(file, 'utf8');
    const importRegex = /import\s+.*?from\s+['"]([^'"]+)['"]/g;

    let match;
    while ((match = importRegex.exec(code)) !== null) {
        const importPath = match[1];
        if (importPath.startsWith('.')) {
            const resolvedPath = path.resolve(path.dirname(file), importPath);

            // Generate possible file extensions
            const extChecks = [];
            if (path.extname(resolvedPath) === '') {
                extChecks.push(resolvedPath + '.js');
                extChecks.push(resolvedPath + '.jsx');
                extChecks.push(resolvedPath + '/index.js');
                extChecks.push(resolvedPath + '/index.jsx');
            } else {
                extChecks.push(resolvedPath);
            }

            let found = false;
            let expectedPath = null;
            let actualPath = null;

            for (const ext of extChecks) {
                if (fs.existsSync(ext)) {
                    found = true;
                    // Check case sensitivity
                    const lowerExt = ext.toLowerCase();
                    if (realNames[lowerExt] && realNames[lowerExt] !== ext) {
                        mismatchFound = true;
                        console.log(`CASE MISMATCH in ${file}:`);
                        console.log(`  Imported as: ${ext}`);
                        console.log(`  Actual file: ${realNames[lowerExt]}\n`);
                    }
                    else if (!realNames[lowerExt]) {
                        // Directory check or similar edge case, can be skipped for now
                    }
                    break;
                }
            }
        }
    }
});

if (!mismatchFound) {
    console.log("No case mismatches found!");
}
