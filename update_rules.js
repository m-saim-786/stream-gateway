const fs = require('fs');
const https = require('https');
const path = require('path');

const URL = 'https://raw.githubusercontent.com/blocklistproject/Lists/master/ads.txt';
const RULES_PER_FILE = 30000;
const MANIFEST_PATH = path.join(__dirname, 'manifest.json');

console.log(`Downloading blocklist from ${URL}...`);

https.get(URL, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Download complete. Parsing domains...');
    
    const lines = data.split('\n');
    const domains = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      
      // Lines are formatted as "0.0.0.0 domain.com"
      const parts = trimmed.split(' ');
      if (parts.length >= 2) {
        domains.push(parts[1]);
      }
    }

    console.log(`Found ${domains.length} domains. Generating rules...`);

    let ruleId = 1;
    let fileIndex = 1;
    let currentRules = [];
    const ruleResources = [];

    // Delete old rules files
    const files = fs.readdirSync(__dirname);
    for (const file of files) {
      if (file.startsWith('rules') && file.endsWith('.json')) {
        fs.unlinkSync(path.join(__dirname, file));
      }
    }

    for (let i = 0; i < domains.length; i++) {
      currentRules.push({
        id: ruleId++,
        priority: 1,
        action: { type: "block" },
        condition: { urlFilter: `||${domains[i]}^` }
      });

      if (currentRules.length === RULES_PER_FILE || i === domains.length - 1) {
        const fileName = `rules_${fileIndex}.json`;
        fs.writeFileSync(path.join(__dirname, fileName), JSON.stringify(currentRules, null, 2));
        
        ruleResources.push({
          id: `ruleset_${fileIndex}`,
          enabled: true,
          path: fileName
        });

        console.log(`Saved ${fileName} with ${currentRules.length} rules.`);
        
        currentRules = [];
        fileIndex++;
      }
    }

    console.log('Updating manifest.json...');
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    manifest.declarative_net_request.rule_resources = ruleResources;
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    
    console.log('Update complete! Reload your extension in Chrome.');
  });
}).on('error', (err) => {
  console.error('Error downloading list:', err.message);
});
