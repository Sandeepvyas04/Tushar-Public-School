const fs = require("fs");
const path = require("path");

const docs = [
  ["tps-prospectus.pdf", "Tushar Public School Prospectus", [
    "Recognized by P.S.E.B. Mohali",
    "Nursery to +2 education in G.K. Estate, Dhandari Khurd, Ludhiana.",
    "Mission: quality education with holistic development.",
    "Vision: responsible, knowledgeable, compassionate citizens.",
    "Facilities: classrooms, playground, library, labs, activity spaces.",
    "Admissions: apply online or visit campus by appointment.",
    "Contact: 9846222226, 7355532295, tusharpublicschool12@gmail.com"
  ]],
  ["admission-form.pdf", "Printable Admission Form", [
    "Student Name: ______________________________",
    "Date of Birth: __________ Gender: __________",
    "Current Class: ______ Desired Class: ________",
    "Father Name: __________________ Phone: _____",
    "Mother Name: __________________ Phone: _____",
    "Address: __________________________________",
    "Previous School: ___________________________",
    "Signature of Parent/Guardian: ______________"
  ]],
  ["school-calendar.pdf", "School Calendar 2026", [
    "Admission Opens: May 1, 2026",
    "Priority Admission Deadline: June 30, 2026",
    "Parent-Teacher Meetings: Monthly, class-wise",
    "Exam Schedule: Shared through school notices",
    "Holidays and events are updated through announcements."
  ]],
  ["fee-structure.pdf", "Fee Structure", [
    "Please contact the school office for the latest class-wise fee details.",
    "Payment methods and concessions are explained during admission counseling.",
    "Office: G.K. Estate, Dhandari Khurd, Ludhiana.",
    "Phone: 9846222226, 7355532295"
  ]],
  ["guidelines.pdf", "Important Guidelines", [
    "Uniform: Students should attend school in prescribed uniform.",
    "Conduct: Respect, discipline, punctuality, and cleanliness are expected.",
    "Safety: Parents should keep contact details updated.",
    "Transport: Contact school office for current transport guidance."
  ]],
  ["school-policies.pdf", "School Policies", [
    "Admission Policy: subject to class availability and document verification.",
    "Attendance Policy: regular attendance is expected from every student.",
    "Discipline Policy: respectful conduct is required on campus.",
    "Parent Handbook: communication and cooperation support student growth.",
    "Student Handbook: academics, values, and participation matter equally."
  ]]
];

function esc(value) {
  return value.replace(/[\\()]/g, "\\$&");
}

function makePdf(title, lines) {
  const content = [
    "BT",
    "/F1 22 Tf",
    "60 760 Td",
    `(${esc(title)}) Tj`,
    "/F1 11 Tf",
    "0 -34 Td",
    "(Tushar Public School | G.K. Estate, Dhandari Khurd, Ludhiana, Punjab - 141010) Tj",
    "0 -24 Td",
    ...lines.flatMap((line) => [`(${esc(line)}) Tj`, "0 -20 Td"]),
    "ET"
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

fs.mkdirSync(path.join(__dirname, "downloads"), { recursive: true });
for (const [file, title, lines] of docs) {
  fs.writeFileSync(path.join(__dirname, "downloads", file), makePdf(title, lines));
}
