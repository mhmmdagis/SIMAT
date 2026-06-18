const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'components/BeritaAgenda.jsx',
  'components/SeputarKecamatan.jsx',
  'components/Artikel.jsx',
  'components/LinkTerkaitSosmed.jsx',
  'components/HeroSection.jsx',
  'components/CTABanner.jsx',
  'components/TopNav.jsx',
  'pages/PublicProfilePage.jsx',
];

function processFile(filePath) {
  const fullPath = path.join(__dirname, filePath);
  if (!fs.existsSync(fullPath)) return;
  
  let content = fs.readFileSync(fullPath, 'utf8');
  let changed = false;

  // Fix: className={``${isDesa ...}` p-6 relative`} -> className={`${isDesa ...} p-6 relative`}
  // Or: className={`w-4 h-4 `${isDesa ? 'text-[#1FB767]' : 'text-[#1e8ff1]'}``}
  // This is a bit tricky with regex, let's just do it carefully.
  
  // Replace double backticks: ``${...}``
  while (content.includes('``${')) {
    content = content.replace(/``\$\{/g, '`${');
    changed = true;
  }
  while (content.includes('}``')) {
    content = content.replace(/}``/g, '}`');
    changed = true;
  }
  
  // Fix className={``${isDesa ? 'bg-[#1FB767]' : 'bg-[#1e8ff1]'}` p-6 text-white relative`}
  // We want to remove the nested backticks and just have one big template literal.
  // Easiest is to replace: 
  // `${isDesa ? 'bg-[#1FB767]' : 'bg-[#1e8ff1]'}`
  // inside an already existing template literal.
  // Let's just find and replace the exact broken patterns.
  
  // Look for: className={`... `${isDesa ? '...' : '...'}` ...`}
  // Replace inner `${isDesa...}` with ${isDesa...}
  content = content.replace(/`\$\{isDesa \? '([^']+)' : '([^']+)'\}`/g, "${isDesa ? '$1' : '$2'}");
  
  // Look for: className={` `${isDesa ? '...' : '...'}` `}
  content = content.replace(/className=\{`([^`]*) \$\{isDesa \? '([^']+)' : '([^']+)'\} ([^`]*)`\}/g, "className={`$1 ${isDesa ? '$2' : '$3'} $4`}");

  // General catch for backticks inside backticks
  content = content.replace(/className=\{`([^`]*)\`\$\{isDesa \? '([^']+)' : '([^']+)'\}\`([^`]*)`\}/g, "className={`$1${isDesa ? '$2' : '$3'}$4`}");
  content = content.replace(/className=\{`([^`]*)\`\$\{isDesa \? '([^']+)' : '([^']+)'\}\`([^`]*)`\}/g, "className={`$1${isDesa ? '$2' : '$3'}$4`}"); // Run twice in case of multiple

  // Fix the specific ones we saw in BeritaAgenda:
  content = content.replace(/className=\{``\$\{isDesa \? 'bg-\[#1FB767\]' : 'bg-\[#1e8ff1\]'\} ([^`]+)`\}/g, "className={`\\${isDesa ? 'bg-[#1FB767]' : 'bg-[#1e8ff1]'} $1`}");
  content = content.replace(/className=\{`([^`]+) `\$\{isDesa \? 'text-\[#1FB767\]' : 'text-\[#1e8ff1\]'\}`\}/g, "className={`$1 \\${isDesa ? 'text-[#1FB767]' : 'text-[#1e8ff1]'}`}");
  
  // One more pass: manually fix known bad strings
  content = content.replace(/className=\{``\$\{isDesa/g, "className={`\\${isDesa");
  content = content.replace(/\}`([ a-zA-Z0-9_-]+)`\}/g, "}$1`}");
  
  if (changed || content !== fs.readFileSync(fullPath, 'utf8')) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Fixed syntax in ${filePath}`);
  }
}

filesToProcess.forEach(processFile);
