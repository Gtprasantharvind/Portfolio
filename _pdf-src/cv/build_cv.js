// Builds GT Prasanth Arvind's CV as an editable .docx (A4, Calibri, ATS-friendly single column).
// Usage: node build_cv.js out.docx  — then LibreOffice turns it into the PDF (see build.sh).
// The experience figures in the summary are filled in from experience.js; everything else is written here.
const fs = require('fs');
const EXP = require('../experience.js').figures();   // live experience figures, worked out from the date
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat, BorderStyle,
  ExternalHyperlink,
} = require('docx');

const FONT = 'Calibri';
const BODY = 21;          // 10.5 pt, as in the previous CV
const INK = '1F2328';
const MUTED = '444C56';

const run = (text, o = {}) => new TextRun({ text, font: FONT, size: BODY, color: INK, ...o });

const section = (title) => new Paragraph({
  spacing: { before: 200, after: 100 },
  keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: '1F2328', space: 3 } },
  children: [new TextRun({ text: title.toUpperCase(), font: FONT, size: 22, bold: true, color: INK, characterSpacing: 30 })],
});

const para = (children, o = {}) => new Paragraph({ spacing: { after: 60, line: 264 }, children, ...o });

const labelled = (label, text) => para([run(label + ': ', { bold: true }), run(text)]);

const bullet = (text) => new Paragraph({
  numbering: { reference: 'bul', level: 0 },
  spacing: { after: 40, line: 264 },
  children: Array.isArray(text) ? text : [run(text)],
});

const roleHead = (title) => new Paragraph({ spacing: { before: 140, after: 0 }, keepNext: true, children: [run(title, { bold: true })] });
const roleSub = (text) => new Paragraph({ spacing: { after: 60 }, keepNext: true, children: [run(text, { italics: true, color: MUTED })] });

const children = [
  // ---------- header ----------
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: [new TextRun({ text: 'GT PRASANTH ARVIND', font: FONT, size: 40, bold: true, color: INK, characterSpacing: 20 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
    children: [run('Structural Design Engineer', { size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [
      run('Coimbatore, Tamil Nadu, India  |  +91 9600997663  |  ', { size: 19 }),
      new ExternalHyperlink({ link: 'mailto:prasanth340@gmail.com', children: [run('prasanth340@gmail.com', { size: 19 })] }),
      run('  |  ', { size: 19 }),
      new ExternalHyperlink({ link: 'https://linkedin.com/in/gtprasantharvind', children: [run('linkedin.com/in/gtprasantharvind', { size: 19 })] }),
      run('  |  ', { size: 19 }),
      new ExternalHyperlink({ link: 'https://gtprasantharvind.github.io/Portfolio/', children: [run('Portfolio', { size: 19 })] }),
    ] }),

  // ---------- summary ----------
  section('Professional Summary'),
  para([run('Civil and Structural Engineer with ' + EXP.totalLong + ' of professional experience, including ' + EXP.akLong + ' of structural design experience focused on high-rise buildings. Holds a Diploma and B.E. in Civil Engineering and an M.E. in Structural Engineering. Experienced in structural analysis and design of high-rise structures, with a strong academic and practical foundation in structural engineering and a continuous focus on sharpening technical skills to deliver faster, more reliable results.')]),
  para([run('Career progression: ', { bold: true }), run('Civil Engineering to Structural Engineering to High-Rise Structural Design.')]),

  // ---------- competencies ----------
  section('Core Competencies'),
  labelled('Structural Design', 'RCC analysis and design, high-rise building design, foundation design, column detailing, beam detailing, slab design, staircase design, lift pit design, seismic design, lateral load analysis, load combinations, member capacity checks'),
  labelled('Codes and Standards', 'IS 456:2000, IS 13920:2016, IS 875 (Parts 1-3), IS 1893 (Part 1):2016'),
  labelled('Structural Software', 'ETABS, SAFE, AutoCAD, STAAD.Pro, Autodesk Revit, Navisworks, SketchUp Pro, Primavera P6, Dynamo, Twinmotion.'),
  labelled('Site Practice', 'Site supervision, rebar inspection, cover check, lap length verification, contractor coordination'),
  labelled('BIM (Supporting)', 'Revit LOD 350 modelling, clash detection, 4D scheduling, RIBA Stages 0-4'),

  // ---------- experience ----------
  section('Professional Experience'),
  roleHead('Structural Design Engineer'),
  roleSub('AK Consultant - Structural Design Consultancy, Chennai, TN | Nov 2024 – Present'),
  bullet('Structural analysis and design of high-rise buildings using ETABS and SAFE, covering gravity and lateral load systems.'),
  bullet([run('Handled 19 projects from G+2 to B+G+19, including B+G+19 apartments at Perungudi and Perambur, G+14 residential towers at Zamin Pallavaram, Vangaivasal and Rajakilpakkam, G+12 at Mangadu, Casagrand Astute (2B+G+9) at Manapakkam, and a G+2 school building at Bathinda, Punjab.')]),
  bullet('Defined gravity, wind and seismic load cases and load combinations to IS 875 (Parts 1-3) and IS 1893 (Part 1):2016.'),
  bullet('Carried out member capacity checks and ductile detailing to IS 456:2000 and IS 13920:2016.'),
  bullet('Designed and detailed foundations, columns, beams, slabs, staircases and lift pits for multi-storey structures.'),
  bullet('Prepared construction-issue drawing sets in AutoCAD, including column layouts, beam schedules, slab reinforcement and RCC section details.'),
  bullet('Provided structural consultancy support and conducted site visits for reinforcement inspection against approved structural drawings.'),

  roleHead('Civil Engineer'),
  roleSub('GRJ Builders - Construction and Development, Coimbatore, TN | Aug 2022 - Aug 2023'),
  bullet('Produced structural drawing packages for G+2 to G+4 residential and commercial buildings, from design brief through to construction-issue.'),
  bullet('Carried out full-time site supervision covering reinforcement placement and structural integrity monitoring at column casting, beam and slab stages.'),
  bullet('Performed rebar inspections, verifying bar diameters, spacing, lap lengths and anchorage against structural specifications.'),
  bullet('Coordinated with contractors and labour supervisors to resolve structural conflicts and maintain construction programme.'),

  // ---------- education ----------
  section('Education'),
  roleHead('M.E. Structural Engineering | Sep 2023 - Apr 2025'),
  para([run('Sri Shakthi Institute of Science and Technology, Coimbatore, TN')], { spacing: { after: 0 }, keepNext: true }),
  para([run('Thesis: TiO2 Infused Concrete for NOx Reduction and Smog Filtration')]),
  roleHead('B.E. Civil Engineering | Aug 2019 - Jul 2022'),
  para([run('KGiSL Institute of Technology, Coimbatore, TN')], { spacing: { after: 0 }, keepNext: true }),
  para([run('TNSCST Certified Research Project')]),
  roleHead('Diploma in Civil Engineering | Jun 2016 - Apr 2019'),
  para([run('Nachimuthu Polytechnic College, Pollachi, TN')], { spacing: { after: 0 }, keepNext: true }),
  para([run('Canada India Co-Operation Project')]),

  // ---------- certifications ----------
  section('Certifications'),
  roleHead('BIM Professional Course - Certified BIM Architecture | Mar 2023 - Oct 2023'),
  para([run('NOVATR (Enzyme-Oneistox), Industry Collaboration - Hong Kong | Revit LOD 350')]),

  // ---------- key projects ----------
  section('Key Projects'),
  roleHead('Apartment Building - Full RCC Structural Package'),
  roleSub('G+2 RCC Frame | IS 456 and IS 13920 | ETABS, SAFE, AutoCAD'),
  bullet('Foundation plan with isolated footings and grade beam layout, reinforcement details and section callouts, designed to IS 456 Cl. 34 with minimum reinforcement per Cl. 26.5.2.1.'),
  bullet('Column schedule C1 to C3 detailed to IS 456 Cl. 26.5.3, with beam keyplan, slab reinforcement (top and bottom steel), staircase sections AA and BB, and lift pit structural detail.'),
  roleHead('BIM Capstone - Structural Coordination, 21-Floor Mixed-Use High-Rise'),
  roleSub('NOVATR (Enzyme-Oneistox), Hong Kong | 2023'),
  bullet('Delivered a full structural Revit model at LOD 350 covering columns, beams, floor slabs and core walls.'),
  bullet('Resolved 270+ structural, MEP and architectural clashes using Navisworks.'),
  bullet('Produced a 4D construction sequence simulation linked to the Primavera P6 programme.'),
  roleHead('TiO2 Infused Concrete - M.E. Thesis Research'),
  roleSub('Photocatalytic Concrete, Phase 1 and 2 | Sri Shakthi Institute | 2023 - 2025'),
  bullet('Investigated TiO2 concrete for NOx reduction across dosages of 0.5 to 3 percent; assessed compressive strength at 7, 14 and 28 days and workability across both phases.'),

  // ---------- achievements ----------
  section('Achievements'),
  bullet('BIM Architecture Certified - NOVATR, Enzyme-Oneistox, LOD 350, Hong Kong.'),
  bullet('TNSCST Certified B.E. Project - Ambient Air Quality Study, Coimbatore.'),
  bullet('Canada India Co-Operation Project - Extended 3D Building Systems Analysis.'),
  bullet('Student Member, Tamil Nadu State Council for Science and Technology (TNSCST).'),
];

const doc = new Document({
  creator: 'GT Prasanth Arvind',
  title: 'GT Prasanth Arvind - CV',
  styles: { default: { document: { run: { font: FONT, size: BODY, color: INK } } } },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 400, hanging: 220 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 794, bottom: 794, left: 907, right: 907 } } },
    children,
  }],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('written', process.argv[2]); });
