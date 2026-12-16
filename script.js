// Utility



// ── LOGO PATH ──────────────────────────────────────────────
// 
const LOGO_PATH = 'logo.png'; // <
// ────────────────────────────────────────────────────────────


const $ = id => document.getElementById(id);
const val = id => ($(id)?.value?.trim() || '');
const num = id => parseFloat($(id)?.value || 0) || 0;
const radioVal = name => (document.querySelector(`input[name="${name}"]:checked`)?.value || '');

function calcTotal() {
  const total =
    num('basicFreight') + num('cartage') + num('hamali') +
    num('gcCharge') + num('otherCharge') - num('advance');
  $('totalDisplay').textContent = 'Rs. ' + total.toLocaleString('en-IN', { minimumFractionDigits: 0 });

  return total;
}

function resetForm() {
  document.getElementById('invoiceForm').reset();
  $('totalDisplay').textContent = '0';
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// PDF Generation
function generatePDF(logoDataUrl) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const GREEN_BG = [11,93,42];     // dark green
  const WHITE = [255, 255, 255];
  const BLACK = [0, 0, 0];  

  // BACKGROUND GREEN
// FULL PAGE BACKGROUND
  doc.setFillColor(11, 93, 42); // dark green
  doc.rect(0, 0, 210, 297, 'F'); // full A4 page

  doc.setFillColor(255,255,255);
  doc.rect(5, 5, 200, 287, 'F');
  

  const M = 10;
  const W = 190;
  let y = M;

  // LIGHT INNER PANEL
  doc.setFillColor(240,248,242);
  doc.rect(M, M, W, 277, 'F');

  //  Helpers 
  const box = (x, y, w, h) => {
    doc.setDrawColor(0, 0, 0);
    doc.rect(x, y, w, h);
  };
  const text = (t, x, y, size = 9, style = 'bold', align = 'left') => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.text(String(t || ''), x, y, { align });
  };
  // AUTOMATIC TEXT WRAPPING
const wrappedText = (
    value,
    x,
    y,
    maxWidth,
    size = 9,
    style = 'bold',
    lineHeight = 4
    ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);

    const lines = doc.splitTextToSize(
        String(value || ''),
        maxWidth
    );

    doc.text(lines, x, y, {
        lineHeightFactor: 1.15
    });

    return lines.length;
  };
  const heading = (t, x, y, align = 'left') => {
    doc.setTextColor(0, 128, 0); // dark green (professional)
    text(t, x, y, 9, 'bold', align);
    doc.setTextColor(0, 0, 0); // reset
  };

  const val = id => document.getElementById(id)?.value || '';
  const num = id => parseFloat(document.getElementById(id)?.value || 0) || 0;
  const radioVal = name => document.querySelector(`input[name="${name}"]:checked`)?.value || '';

  const money = n => n ? 'Rs. ' + n.toLocaleString('en-IN') : '';

  //  Data 
  const data = {

    date: val('dated'),
    vehicle: val('vehicleNo'),
    lrNo: val('lrNo'),
    from: val('from'),
    to: val('to'),
    consignor: val('consignorName'),
    consignee: val('consigneeName'),
    gstin: val('gstincsg'),
    consigneegst: val('gstin'),
    description: val('description'),
    invoiceNo: val('invoiceNo'),
    privateMark: val('privateMarks'),
    valueGoods: val('valueGoods'),
    actualWeight: val('weightActual'),
    chargedWeight: val('weightCharged'),
    payMode: radioVal('payMode'),
    basic: num('basicFreight'),
    cartage: num('cartage'),
    hamali: num('hamali'),
    gc: num('gcCharge'),
    other: num('otherCharge'),
    advance: num('advance'),
    total:
      num('basicFreight') +
      num('cartage') +
      num('hamali') +
      num('gcCharge') +
      num('otherCharge') -
      num('advance')
  };
  doc.setFillColor(200, 230, 210);
  doc.rect(M, y, W, 10, 'F');
  
  doc.setDrawColor(0, 100, 0);
  doc.setLineWidth(0.3);
  doc.line(M, y + 10, M + W, y + 10);

  //  HEADER BOX 
  // ── HEADER BOX ─────────────────
  doc.setFillColor(6,64,28); 
  doc.rect(M, y, W, 25, 'F');

  let textStartX = M + 2; // default (no logo)

  // ✅ LOGO + COMPANY NAME
  if (logoDataUrl) {
    let format = 'JPEG';
    if (logoDataUrl.startsWith('data:image/png')) format = 'PNG';

    try {
      // Logo
      doc.addImage(logoDataUrl, format, M + 2, y + 3, 18, 18);

      // Shift text because logo exists
      textStartX = M + 22;

      // Company Name
      doc.setTextColor(100, 149, 237); // light blue 
      text('YASHVARDHAN LOGISTICS', textStartX, y + 8, 16, 'bold');
      doc.setTextColor(0, 0, 0);

    } catch (e) {
      console.error("Failed to add logo", e);

      // fallback center
      doc.setTextColor(100, 149, 237); // light blue 
      text('YASHVARDHAN LOGISTICS', M + W / 2, y + 8, 16, 'bold', 'center');
      doc.setTextColor(0, 0, 0);
    }

  } else {
    // No logo → align nicely left (NOT center for better layout)
    text('YASHVARDHAN LOGISTICS', textStartX, y + 8, 16, 'bold');
  }
  doc.setTextColor(255,255,255);
  // ✅ LEFT SIDE DETAILS (proper flow)
  text('Email: yashvardhanlogistics@gmail.com', textStartX, y + 14);
  text('H.O: 39, ATS Navlakha near maruti tiles, Lohamandi, Indore(M.P), 452001', textStartX, y + 19);
  text('Phone: 9826497400 | 9826978930 | 7067251280 | 7748017884 | Landline: 07314880555', textStartX, y + 24);

  // ✅ RIGHT SIDE GST (clean alignment)
  text(
    'GSTIN: 23ALVPT7013J1ZM | PAN: ALVPT7013J',
    M + W - 2,
    y + 8,
    9,
    'bold',
    'right'
  );
  doc.setTextColor(0,0,0);
  // Optional divider (makes it look premium)
  doc.line(M, y + 26, M + W, y + 26);

  y += 28;

  // TOP ROW 
  // green bg
  doc.setFillColor(...GREEN_BG); 
  doc.rect(M, y, W, 10, 'F');
  // box(M, y, W, 10);
  // white  text
  doc.setTextColor(...WHITE);
  text(`Date: ${data.date}`, M + 2, y + 6);
  text(`Vehicle No: ${data.vehicle}`, M + 75, y + 6);
  text(`LR No: ${data.lrNo}`, M + 150, y + 6);

  y += 10;
  doc.setTextColor(...BLACK);
  

  //  FROM / TO 
  
   const leftX = M + 2;

   const rightX = M + W / 2 + 2;
   const fieldWidth = W / 2 - 4;

   doc.setFont('helvetica', 'bold');
   doc.setFontSize(9);

   const fromLines = doc.splitTextToSize(
       data.from || '',
       fieldWidth
   );
   
   const toLines = doc.splitTextToSize(
       data.to || '',
       fieldWidth
   );

   const maxLines = Math.max(
       fromLines.length,
       toLines.length,
       1
   );

   const fieldHeight = Math.max(
       15,
       10 + (maxLines - 1) * 4 + 3
   );

   box(M, y, W / 2, fieldHeight);
   box(M + W / 2, y, W / 2, fieldHeight);

   heading('FROM:', leftX, y + 5);
   heading('TO:', rightX, y + 5);

   doc.setTextColor(220, 20, 60);

   wrappedText(data.from, leftX, y + 10, fieldWidth);
   wrappedText(data.to, rightX, y + 10, fieldWidth);

   doc.setTextColor(0, 0, 0);

   y += fieldHeight;
 
//  CONSIGNOR / CONSIGNEE 
  

const halfWidth = W / 2;

const leftNameX = M + 2;
const rightNameX = M + halfWidth + 2;

const nameWidth = halfWidth - 5;
const gstWidth = halfWidth - 16;

doc.setFont('helvetica', 'bold');
doc.setFontSize(9);

// Calculate required lines
const consignorLines = doc.splitTextToSize(
    data.consignor || '',
    nameWidth
);

const consigneeLines = doc.splitTextToSize(
    data.consignee || '',
    nameWidth
);

const consignorGstLines = doc.splitTextToSize(
    data.gstin || '',
    gstWidth
);

const consigneeGstLines = doc.splitTextToSize(
    data.consigneegst || '',
    gstWidth
);

// Calculate vertical space
const leftGstY = 10 + consignorLines.length * 4 + 2;
const rightGstY = 10 + consigneeLines.length * 4 + 2;

const leftHeight =
    leftGstY + consignorGstLines.length * 4 + 2;

const rightHeight =
    rightGstY + consigneeGstLines.length * 4 + 2;

const sectionHeight = Math.max(
    20,
    leftHeight,
    rightHeight
);

// Draw boxes
box(M, y, halfWidth, sectionHeight);
box(M + halfWidth, y, halfWidth, sectionHeight);

// CONSIGNOR
heading('CONSIGNOR:', leftNameX, y + 5);

doc.setTextColor(220, 20, 60);

wrappedText(
    data.consignor,
    leftNameX,
    y + 10,
    nameWidth
);

heading('GSTIN:', leftNameX, y + leftGstY);

wrappedText(
    data.gstin,
    M + 23,
    y + leftGstY,
    gstWidth
);

// CONSIGNEE
heading('CONSIGNEE:', rightNameX, y + 5);

wrappedText(
    data.consignee,
    rightNameX,
    y + 10,
    nameWidth
);

heading('GSTIN:', rightNameX, y + rightGstY);

wrappedText(
    data.consigneegst,
    M + halfWidth + 23,
    y + rightGstY,
    gstWidth
);

doc.setTextColor(0, 0, 0);

// Move next section down
y += sectionHeight;
  

  
  //  GOODS TABLE 
  

  doc.setFillColor(...GREEN_BG);
  doc.rect(M, y, W, 10, 'F');
  // Vertical lines in heading
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);

  doc.line(M + 87, y, M + 87, y + 10);
  doc.line(M + 120 ,y, M + 120, y + 10);
  doc.line(M + 157, y, M + 157, y + 10);

  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(...WHITE);
  text('Description', M + 2, y + 6);
  text('Actual Weight(M.T)', M + 89,y+6);
  text('Charged Weight(M.T)', M + 123, y + 6);
  text('Invoice No', M + 160, y + 6);
  doc.setTextColor(...BLACK);

  y += 10;

  

 

  // GOODS DETAILS - DYNAMIC HEIGHT

const descWidth = 84;
const actualWidth = 32;
const chargedWidth = 32;
const invoiceWidth = 28;

// Calculate lines for each column
const descLines = doc.splitTextToSize(
    data.description || '',
    descWidth
);

const actualLines = doc.splitTextToSize(
    data.actualWeight || '',
    actualWidth
);

const chargedLines = doc.splitTextToSize(
    data.chargedWeight || '',
    chargedWidth
);

const invoiceLines = doc.splitTextToSize(
    data.invoiceNo || '',
    invoiceWidth
);

// Find maximum lines
const maxRowLines = Math.max(
    descLines.length,
    actualLines.length,
    chargedLines.length,
    invoiceLines.length,
    1
);

// Calculate dynamic height
const descriptionHeight = Math.max(
    20,
    8 + (maxRowLines - 1) * 4 + 5
);

// Draw box
box(M, y, W, descriptionHeight);

// VERTICAL COLUMN SEPARATORS

const col1 = M + 87;
const col2 = M + 120;
const col3 = M + 157;

doc.setDrawColor(0, 0, 0);
doc.setLineWidth(0.3);

// Line between Description and Actual Weight
doc.line(col1, y, col1, y + descriptionHeight);

// Line between Actual Weight and Charged Weight
doc.line(col2, y, col2, y + descriptionHeight);

// Line between Charged Weight and Invoice No
doc.line(col3, y, col3, y + descriptionHeight);

// Description
wrappedText(
    data.description,
    M + 2,
    y + 8,
    descWidth
);

// Actual Weight
wrappedText(
    data.actualWeight,
    M + 90,
    y + 8,
    actualWidth
);

// Charged Weight
wrappedText(
    data.chargedWeight,
    M + 126,
    y + 8,
    chargedWidth
);

// Invoice Number
wrappedText(
    data.invoiceNo,
    M + 160,
    y + 8,
    invoiceWidth
);

// Move next section down
y += descriptionHeight;
    

   // EXTRA DETAILS
  doc.setFillColor(...GREEN_BG);
  doc.rect(M, y, W, 10, 'F');
  doc.setTextColor(...WHITE); 
  text('Value of Goods:', M + 2, y + 6);
  text(data.valueGoods,  M + 28, y + 6);
  text('Payment Mode:', M + 70, y + 6);
  text(data.payMode, M + 95, y + 6);
  text('Private Mark:', M+120,y+6);
  text(data.privateMark,M+142,y+6);


  doc.setTextColor(0,0,0);  

  y += 10;
  


 

  
  // CHARGES TABLE (DYNAMIC HEIGHT) 

  const charges = [
    ['Basic Freight', money(data.basic)],
    ['Cartage', money(data.cartage)],
    ['Hamali', money(data.hamali)],
    ['GC Charge', money(data.gc)],
    ['Other Charges', money(data.other)],
    ['Advance', money(data.advance)],
    ['TOTAL', money(data.total), true]
  ];


  let rowHeight = 7;
  let padding = 7;

  // ðŸ‘‰ calculate total height
  let boxHeight = charges.length * rowHeight + 0.5;

  // draw box with correct height
  
  box(M, y, W, boxHeight);

  // start writing inside
  let cy = y + 6;

 charges.forEach(([label, value, isTotal], i) => {

    let rowY = y + (i * rowHeight) + 5; // consistent spacing

    // Divider before TOTAL
    if (isTotal) {
      doc.setDrawColor(0, 128, 0);
      doc.setLineWidth(0.5);
      doc.line(M, rowY - 3, M + W, rowY - 3);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.2);
    }

    if (isTotal) {

      doc.setFillColor(...GREEN_BG);
      doc.rect(M, rowY - 5, W, rowHeight, 'F');

      doc.setTextColor(255,255,255);
      doc.setFontSize(11);

      text(label, M + 2, rowY);
      text(value, M + W - 2, rowY, 11, 'bold', 'right');

      doc.setTextColor(0,0,0);
      doc.setFontSize(9);

    } else {
      text(label, M + 2, rowY);
      text(value, M + W - 2, rowY, 9, 'bold', 'right');
    }
  });
  

  y += boxHeight;

  //  FOOTER 
  box(M, y, W, 20);

  text('Receiver Signature', M + 5, y + 15);
  text('Booking Clerk', M + 80, y + 15);
  text('Authorised Signatory', M + 140, y + 15);

  //  SAVE 
  doc.save(`Bilty_${data.gcNo || 'file'}.pdf`);


}

// Form Submit 
document.getElementById('invoiceForm').addEventListener('submit', function (e) {
  e.preventDefault();

  // Load logo from the fixed path, convert to base64, then generate PDF
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    generatePDF(dataUrl);
  };
  img.onerror = function () {
    console.warn('Logo not found at: ' + LOGO_PATH + '. Generating PDF without logo.');
    generatePDF(null);
  };
  img.src = LOGO_PATH;
});

// Init total on load
window.addEventListener('load', () => {
  calcTotal();
  // Set today's date as default
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('dated').value = today;
});
