export const DEFAULT_CSV_DATA = `Môn;Tên môn;Lớp;Chuyên ngành;Số sinh viên cần học;Part;Giảng viên;Số giờ AP
AMD201;Advanced Microservices Development and Deployment - System Design - Microservices Architechture - Cloud Computing;CO1303;3+0 COMP&AI;21;2 Part;longndt;45
AMD201;Advanced Microservices Development and Deployment - System Design - Microservices Architechture - Cloud Computing;CO1302;3+0 COMP&AI;28;2 Part;longndt;45
COMP1551;Application Development ;CO1304;3+0 COMP&AI;22;2 Part;cuonghd7;48
COMP1589;Computer Systems and Internet Technologies ;CO1403;;18;2 Part;thoatt6;48
COMP1589;Computer Systems and Internet Technologies ;CO1402;;18;2 Part;thoatt6;48
COMP1643 ;Information and Content Management ;CO1205-Eng;3+0;10;2 Part;nathb;36
COMP1649;Human Computer Interaction and Design;TCH2902;TopUp-IT;23;2 Part;nathb;36
COMP1649;Human Computer Interaction and Design;CO1301;3+0 COMP&AI;25;2 Part;nathb;36
COMP1682.1;Final Year Projects Part 1;TCH2902;TopUp-IT;12;2 Part;tungdt2;18
COMP1682.1;Final Year Projects - Proposal guidance and literature review - Generative AI in application development;CO1205-Eng;3+0;7;2 Part;tungdt2;45
COMP1682.2;Final Year Projects Part 2 - Front-end;TCH2902.1;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;Final Year Projects Part 2 - Back-end;TCH2902.2;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;Final Year Projects Part 2 - Game;TCH2902.3;TopUp-IT;12;2 Part;longndt;15
COMP1682.2;Final Year Projects - Project supervision;CO1301.1;3+0 COMP&AI;25;2 Part;tungdt2;15
COMP1682.2;Final Year Projects - Project supervision;CO1301.2;3+0 COMP&AI;25;2 Part;longndt;15
COMP1682.2;Final Year Projects - Project supervision;CO1301.3;3+0 COMP&AI;25;2 Part;thoatt6;15
COMP1682.2;Final Year Projects - DevOps specialization;CO1301;3+0 COMP&AI;25;2 Part;longndt;15
COMP1682.3;Final Year Projects Part 3;TCH2901.1;TopUp-IT;11;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;TCH2901.2;TopUp-IT;11;2 Part;longndt;18
COMP1682.3;Final Year Projects Part 3;COMP1682 RE FA26;TopUp-IT;7;2 Part;tungntl;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 5;3+0;10;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 4;3+0;9;2 Part;thoatt6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 3;3+0;10;2 Part;huongvd6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 2;3+0;10;2 Part;huongvd6;18
COMP1682.3;Final Year Projects Part 3;CO1203-04-05 1;3+0;10;2 Part;quandh13;18
COMP1752;Object Oriented Programming ;CO1403;;18;2 Part;quandh13;48
COMP1752;Object Oriented Programming ;CO1402;;18;2 Part;quandh13;48
COMP1753;Programming Foundations ;CO1501;3+0;20;2 Part;tungdt2;48
COMP1770;Professional Project Management ;CO1401;3+0 COMP&AI;25;2 Part;thoatt6;48
COMP1773;User Interface Design ;CO1401;3+0 COMP&AI;25;2 Part;nathb;48
COMP1786;Mobile Application Design And Development;TCH2902;TopUp-IT;20;2 Part;longndt;36
COMP1786;Mobile Application Design And Development;CO1205-Eng;3+0;10;2 Part;longndt;36
COMP1787;Requirements Management;CO1301;3+0 COMP&AI;25;2 Part;omar;36
COMP1807;Agile Development with SCRUM ;CO1304;3+0 COMP&AI;22;2 Part;omar;48
COMP1810;Data and Web Analytics;CO1304;3+0 COMP;19;2 Part;quandh13;48
COMP1841;Web Programming 1 ;CO1401;3+0 COMP&AI;25;2 Part;huongvd6;48
COMP1842;Web Programming 2 ;CO1303;3+0 COMP&AI;21;2 Part;huongvd6;48
COMP1842;Web Programming 2 ;CO1302;3+0 COMP&AI;28;2 Part;thoatt6;48
COMP1843;Principles of Security ;CO1403;;18;2 Part;omar;48
COMP1843;Principles of Security ;CO1402;;18;2 Part;omar;48
COMP1844;Information Analysis and Visualisation ;CO1303;3+0 COMP&AI;21;2 Part;nathb;48
COMP1844;Information Analysis and Visualisation ;CO1302;3+0 COMP&AI;28;2 Part;nathb;48
COMP1845;Systems Development ;CO1404;3+0 COMP&AI;10;2 Part;tungntl;48
COMP1856;Software Engineering;CO1501;3+0;20;2 Part;tungntl;48
COMP1857;Introduction to Data Science;CO1404;3+0 COMP&AI;10;2 Part;omar;48
COMP1858;Data Structures and Algorithms;CO1303;3+0 COMP&AI;21;2 Part;quandh13;48
COMP1858;Data Structures and Algorithms;CO1302;3+0 COMP&AI;28;2 Part;quandh13;48
MACG101;Advanced math for Computer Science;CO1401;;10;2 Part;tungntl;45
MATH1179;Mathematics for Computer Science ;CO1404;3+0 COMP&AI;10;2 Part;tungntl;48`;

export interface CSVRow {
  id: string;
  mon: string;
  tenMon: string;
  lop: string;
  chuyenNganh: string;
  soSinhVien: number;
  part: string;
  giangVien: string;
  soGioAP: number;
}

export function parseCSV(text: string): CSVRow[] {
  if (!text) return [];
  const result: string[][] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentValue = "";

  // Semicolon separator
  const separator = ';';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === separator && !inQuotes) {
      row.push(currentValue.trim());
      currentValue = "";
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip LF after CR
      }
      row.push(currentValue.trim());
      if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
        result.push(row);
      }
      row = [];
      currentValue = "";
    } else {
      currentValue += char;
    }
  }

  if (currentValue !== "" || row.length > 0) {
    row.push(currentValue.trim());
    result.push(row);
  }

  if (result.length <= 1) return [];

  // Check headers
  const firstRow = result[0].map(h => h.toLowerCase().trim());
  const hasHeaders = firstRow.some(h => h.includes("môn") || h.includes("giảng viên") || h.includes("lớp"));
  
  const dataRows = hasHeaders ? result.slice(1) : result;

  return dataRows.map((r, index) => {
    const getVal = (colIdx: number) => r[colIdx] || "";
    // Clean up title/course desc formatting
    let tenMonRaw = getVal(1).replace(/[\r\n]+/g, " ");
    
    return {
      id: `row-${index}-${Date.now()}`,
      mon: getVal(0).trim(),
      tenMon: tenMonRaw.trim(),
      lop: getVal(2).trim(),
      chuyenNganh: getVal(3).trim(),
      soSinhVien: parseInt(getVal(4)) || 0,
      part: getVal(5).trim(),
      giangVien: getVal(6).trim() || "Chưa phân công",
      soGioAP: parseFloat(getVal(7)) || 0
    };
  });
}
