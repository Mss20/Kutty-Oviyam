const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

function generateDiagramSvg() {
  const width = 1100;
  const height = 770;

  // Strict typography and black & white colors
  const fontFam = "'Times New Roman', Times, serif";
  const fontSize = 12; // Strictly 12px / 12pt
  const strokeColor = "#000000";
  const strokeWidth = 1.6;
  const fillColor = "#ffffff";
  const textColor = "#000000";

  // Helper to render Entity Box
  function renderEntity(x, y, w, title, fields) {
    const headerHeight = 28;
    const rowHeight = 20;
    const totalHeight = headerHeight + fields.length * rowHeight + 8;
    
    let svg = `
      <!-- Entity: ${title} -->
      <g id="entity-${title}">
        <!-- Outer Box -->
        <rect x="${x}" y="${y}" width="${w}" height="${totalHeight}" 
              fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
        <!-- Header Separator Line -->
        <line x1="${x}" y1="${y + headerHeight}" x2="${x + w}" y2="${y + headerHeight}" 
              stroke="${strokeColor}" stroke-width="${strokeWidth}" />
        <!-- Entity Header Title -->
        <text x="${x + w / 2}" y="${y + 19}" 
              font-family="${fontFam}" font-size="${fontSize}" font-weight="bold" 
              text-anchor="middle" fill="${textColor}">${title}</text>
    `;

    fields.forEach((f, idx) => {
      const rowY = y + headerHeight + 15 + idx * rowHeight;
      // Field name (left aligned)
      svg += `
        <text x="${x + 12}" y="${rowY}" 
              font-family="${fontFam}" font-size="${fontSize}" fill="${textColor}">${f.name}</text>
      `;
      // Key constraint (PK / FK) (right aligned)
      if (f.key) {
        svg += `
          <text x="${x + w - 12}" y="${rowY}" 
                font-family="${fontFam}" font-size="${fontSize}" font-weight="bold" 
                text-anchor="end" fill="${textColor}">(${f.key})</text>
        `;
      }
    });

    svg += `</g>`;
    return { svg, height: totalHeight };
  }

  // Helper to render Diamond Relationship
  function renderDiamond(cx, cy, label, w = 70, h = 34) {
    const hw = w / 2;
    const hh = h / 2;
    const p1 = `${cx},${cy - hh}`;
    const p2 = `${cx + hw},${cy}`;
    const p3 = `${cx},${cy + hh}`;
    const p4 = `${cx - hw},${cy}`;

    return `
      <g id="rel-${label}">
        <polygon points="${p1} ${p2} ${p3} ${p4}" 
                 fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
        <text x="${cx}" y="${cy + 4}" 
              font-family="${fontFam}" font-size="${fontSize}" font-style="italic" font-weight="bold" 
              text-anchor="middle" fill="${textColor}">${label}</text>
      </g>
    `;
  }

  // Define Entities
  const userFields = [
    { name: "_id", key: "PK" },
    { name: "firstName" },
    { name: "lastName" },
    { name: "parentEmail" },
    { name: "password" },
    { name: "createdAt" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  const loginLogFields = [
    { name: "_id", key: "PK" },
    { name: "userId", key: "FK" },
    { name: "parentEmail" },
    { name: "username" },
    { name: "childName" },
    { name: "status" },
    { name: "loginAt" },
    { name: "createdAt" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  const passwordResetFields = [
    { name: "_id", key: "PK" },
    { name: "userId", key: "FK" },
    { name: "token" },
    { name: "expiresAt" },
    { name: "createdAt" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  const activityProgressFields = [
    { name: "_id", key: "PK" },
    { name: "userId", key: "FK" },
    { name: "activityId" },
    { name: "category" },
    { name: "completed" },
    { name: "completedAt" },
    { name: "createdAt" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  const tracingProgressFields = [
    { name: "_id", key: "PK" },
    { name: "activityId" },
    { name: "userId", key: "FK" },
    { name: "accuracy" },
    { name: "attempts" },
    { name: "completed" },
    { name: "completedAt" },
    { name: "module" },
    { name: "progress" },
    { name: "stars" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  const rewardFields = [
    { name: "_id", key: "PK" },
    { name: "title" },
    { name: "userId", key: "FK" },
    { name: "category" },
    { name: "createdAt" },
    { name: "earnedAt" },
    { name: "requiredActivities" },
    { name: "stars" },
    { name: "type" },
    { name: "updatedAt" },
    { name: "__v" }
  ];

  // Coordinates
  // 1. USERS (Center-Top)
  const usersX = 430;
  const usersY = 48;
  const usersW = 240;
  const usersBox = renderEntity(usersX, usersY, usersW, "USERS", userFields);

  // 2. LOGINLOGS (Top-Left)
  const loginX = 40;
  const loginY = 45;
  const loginW = 230;
  const loginBox = renderEntity(loginX, loginY, loginW, "LOGINLOGS", loginLogFields);

  // 3. PASSWORDRESETTOKENS (Bottom-Left)
  const pwdX = 40;
  const pwdY = 365;
  const pwdW = 230;
  const pwdBox = renderEntity(pwdX, pwdY, pwdW, "PASSWORDRESETTOKENS", passwordResetFields);

  // 4. ACTIVITYPROGRESSES (Top-Right)
  const actX = 830;
  const actY = 45;
  const actW = 230;
  const actBox = renderEntity(actX, actY, actW, "ACTIVITYPROGRESSES", activityProgressFields);

  // 5. REWARDS (Bottom-Right)
  const rewX = 830;
  const rewY = 345;
  const rewW = 230;
  const rewBox = renderEntity(rewX, rewY, rewW, "REWARDS", rewardFields);

  // 6. TRACINGPROGRESSES (Bottom-Center)
  const traceX = 425;
  const traceY = 370;
  const traceW = 250;
  const traceBox = renderEntity(traceX, traceY, traceW, "TRACINGPROGRESSES", tracingProgressFields);

  // Relationships & Diamonds
  // Rel 1: USERS <has> LOGINLOGS
  const rel1Y = 145;
  const rel1Diamond = renderDiamond(350, rel1Y, "has", 68, 34);

  // Rel 2: USERS <has> PASSWORDRESETTOKENS
  const rel2Y = 455;
  const rel2Diamond = renderDiamond(330, rel2Y, "has", 68, 34);

  // Rel 3: USERS <tracks> TRACINGPROGRESSES
  const rel3X = 550;
  const rel3Y = 308;
  const rel3Diamond = renderDiamond(rel3X, rel3Y, "tracks", 74, 34);

  // Rel 4: USERS <tracks> ACTIVITYPROGRESSES
  const rel4Y = 145;
  const rel4Diamond = renderDiamond(750, rel4Y, "tracks", 74, 34);

  // Rel 5: USERS <earns> REWARDS
  const rel5Y = 475;
  const rel5Diamond = renderDiamond(770, rel5Y, "earns", 68, 34);

  const fullSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <style>
    text { font-family: ${fontFam}; }
    .cardinality { font-family: ${fontFam}; font-size: ${fontSize}px; font-weight: bold; fill: ${textColor}; }
    .note-title { font-family: ${fontFam}; font-size: ${fontSize}px; font-weight: bold; fill: ${textColor}; }
    .note-body { font-family: ${fontFam}; font-size: ${fontSize}px; fill: #111111; }
  </style>

  <!-- Background (Pure White) -->
  <rect width="${width}" height="${height}" fill="#ffffff" />

  <!-- Diagram Title -->
  <text x="${width / 2}" y="28" 
        font-family="${fontFam}" font-size="${fontSize + 2}" font-weight="bold" letter-spacing="0.5"
        text-anchor="middle" fill="${textColor}">KUTTY OVIYAM — ENTITY RELATIONSHIP (ER) DIAGRAM</text>

  <!-- CONNECTOR LINES & CARDINALITIES -->

  <!-- 1. USERS <has> LOGINLOGS -->
  <!-- Line from USERS left (430, 145) to Diamond right (384, 145) -->
  <line x1="430" y1="${rel1Y}" x2="384" y2="${rel1Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Line from Diamond left (316, 145) to LOGINLOGS right (270, 145) -->
  <line x1="316" y1="${rel1Y}" x2="270" y2="${rel1Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Cardinality labels -->
  <text x="418" y="${rel1Y - 6}" class="cardinality" text-anchor="end">1</text>
  <text x="282" y="${rel1Y - 6}" class="cardinality">1..*</text>

  <!-- 2. USERS <has> PASSWORDRESETTOKENS -->
  <!-- Line from USERS left (430, 200) -> left to X=350 -> down to Y=455 -> left to Diamond right (364, 455) -->
  <polyline points="430,200 350,200 350,${rel2Y} 364,${rel2Y}" 
            fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Line from Diamond left (296, 455) to PASSWORDRESETTOKENS right (270, 455) -->
  <line x1="296" y1="${rel2Y}" x2="270" y2="${rel2Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Cardinality labels -->
  <text x="418" y="193" class="cardinality" text-anchor="end">1</text>
  <text x="282" y="${rel2Y - 6}" class="cardinality">1..*</text>

  <!-- 3. USERS <tracks> TRACINGPROGRESSES -->
  <!-- Line from USERS bottom (550, 244) down to Diamond top (550, 291) -->
  <line x1="${rel3X}" y1="244" x2="${rel3X}" y2="291" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Line from Diamond bottom (550, 325) down to TRACINGPROGRESSES top (550, 370) -->
  <line x1="${rel3X}" y1="325" x2="${rel3X}" y2="370" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Cardinality labels -->
  <text x="562" y="260" class="cardinality">1</text>
  <text x="562" y="358" class="cardinality">1..*</text>

  <!-- 4. USERS <tracks> ACTIVITYPROGRESSES -->
  <!-- Line from USERS right (670, 145) to Diamond left (713, 145) -->
  <line x1="670" y1="${rel4Y}" x2="713" y2="${rel4Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Line from Diamond right (787, 145) to ACTIVITYPROGRESSES left (830, 145) -->
  <line x1="787" y1="${rel4Y}" x2="830" y2="${rel4Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Cardinality labels -->
  <text x="682" y="${rel4Y - 6}" class="cardinality">1</text>
  <text x="818" y="${rel4Y - 6}" class="cardinality" text-anchor="end">1..*</text>

  <!-- 5. USERS <earns> REWARDS -->
  <!-- Line from USERS right (670, 200) -> right to X=750 -> down to Y=475 -> right to Diamond left (736, 475) -->
  <polyline points="670,200 750,200 750,${rel5Y} 736,${rel5Y}" 
            fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Line from Diamond right (804, 475) to REWARDS left (830, 475) -->
  <line x1="804" y1="${rel5Y}" x2="830" y2="${rel5Y}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />
  <!-- Cardinality labels -->
  <text x="682" y="193" class="cardinality">1</text>
  <text x="818" y="${rel5Y - 6}" class="cardinality" text-anchor="end">1..*</text>

  <!-- DIAMONDS -->
  ${rel1Diamond}
  ${rel2Diamond}
  ${rel3Diamond}
  ${rel4Diamond}
  ${rel5Diamond}

  <!-- ENTITY BOXES -->
  ${usersBox.svg}
  ${loginBox.svg}
  ${pwdBox.svg}
  ${actBox.svg}
  ${rewBox.svg}
  ${traceBox.svg}

  <!-- ARCHITECTURAL / SCHEMA EXPLANATION NOTE BOX -->
  <g id="schema-notes">
    <rect x="180" y="660" width="740" height="92" 
          fill="#fafafa" stroke="${strokeColor}" stroke-width="1.2" stroke-dasharray="5,3" />
    <text x="195" y="678" class="note-title">[ Schema &amp; Architectural Notes — Times New Roman Size 12 ]</text>
    <text x="195" y="696" class="note-body">• Drawings &amp; Artworks: Handled client-side (HTML5 Canvas); view &amp; local download only (Not saved in MongoDB).</text>
    <text x="195" y="714" class="note-body">• Cardinalities: USERS (1) has (1..*) LOGINLOGS; USERS (1) tracks (1..*) ACTIVITYPROGRESSES.</text>
    <text x="195" y="732" class="note-body">• Constraints: (PK) denotes Primary Key (_id), (FK) denotes Foreign Key referencing User identity.</text>
  </g>
</svg>`;

  return fullSvg;
}

async function run() {
  const svgContent = generateDiagramSvg();
  
  // Save base SVG
  const svgPath = path.join(__dirname, '..', 'entity_relationship_diagram_tnr.svg');
  fs.writeFileSync(svgPath, svgContent, 'utf8');
  console.log(`Saved SVG to ${svgPath}`);

  // Also update default entity_relationship_diagram_bw.svg
  fs.writeFileSync(path.join(__dirname, '..', 'entity_relationship_diagram_bw.svg'), svgContent, 'utf8');

  // Render to high-DPI (2x scale for crystal-clear readability)
  const pngPath = path.join(__dirname, '..', 'entity_relationship_diagram_tnr.png');
  const bwPngPath = path.join(__dirname, '..', 'entity_relationship_diagram_bw.png');

  const pngBuffer = await sharp(Buffer.from(svgContent), { density: 240 })
    .png({ quality: 100 })
    .toBuffer();

  fs.writeFileSync(pngPath, pngBuffer);
  fs.writeFileSync(bwPngPath, pngBuffer);
  console.log(`Saved High-Res PNG to ${pngPath} and ${bwPngPath}`);

  // Copy to brain/artifacts dir
  const brainDir = 'C:/Users/M.SATHISH/.gemini/antigravity-ide/brain/e949cae0-208e-4b23-8ad0-716e6b2c3f37';
  if (fs.existsSync(brainDir)) {
    fs.copyFileSync(pngPath, path.join(brainDir, 'entity_relationship_diagram_tnr.png'));
    fs.copyFileSync(pngPath, path.join(brainDir, 'entity_relationship_diagram_bw.png'));
    console.log('Copied to brain artifacts directory!');
  }
}

run().catch(console.error);
