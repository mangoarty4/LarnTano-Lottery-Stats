"use strict";

const STORAGE_KEY = "larn_tano_lottery_records_v1";

const lotteryForm = document.getElementById("lotteryForm");
const editIdInput = document.getElementById("editId");

const drawDateInput = document.getElementById("drawDate");
const drawDayInput = document.getElementById("drawDay");
const firstPrizeInput = document.getElementById("firstPrize");
const lastTwoInput = document.getElementById("lastTwo");
const frontThree1Input = document.getElementById("frontThree1");
const frontThree2Input = document.getElementById("frontThree2");
const lastThree1Input = document.getElementById("lastThree1");
const lastThree2Input = document.getElementById("lastThree2");
const noteInput = document.getElementById("note");

const saveButton = document.getElementById("saveButton");
const clearButton = document.getElementById("clearButton");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const showAllButton = document.getElementById("showAllButton");

const lotteryTableBody = document.getElementById("lotteryTableBody");
const recordCount = document.getElementById("recordCount");

const exportButton = document.getElementById("exportButton");
const importButton = document.getElementById("importButton");
const importFile = document.getElementById("importFile");

const toast = document.getElementById("toast");
const currentYear = document.getElementById("currentYear");

let lotteryRecords = loadRecords();


function loadRecords() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการอ่านข้อมูล:", error);
    return [];
  }
}


function saveRecords() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(lotteryRecords)
    );

    return true;
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการบันทึกข้อมูล:", error);
    showToast("ไม่สามารถบันทึกข้อมูลได้", "error");
    return false;
  }
}


function generateId() {
  return `${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}


function keepOnlyNumbers(inputElement) {
  inputElement.value = inputElement.value.replace(/\D/g, "");
}


function setupNumericInputs() {
  const numericInputs = [
    firstPrizeInput,
    lastTwoInput,
    frontThree1Input,
    frontThree2Input,
    lastThree1Input,
    lastThree2Input
  ];

  numericInputs.forEach((inputElement) => {
    inputElement.addEventListener("input", () => {
      keepOnlyNumbers(inputElement);
    });
  });
}


function getThaiDayFromDate(dateValue) {
  if (!dateValue) {
    return "";
  }

  const dateParts = dateValue.split("-");

  if (dateParts.length !== 3) {
    return "";
  }

  const year = Number(dateParts[0]);
  const month = Number(dateParts[1]) - 1;
  const day = Number(dateParts[2]);

  const date = new Date(year, month, day);

  const thaiDays = [
    "วันอาทิตย์",
    "วันจันทร์",
    "วันอังคาร",
    "วันพุธ",
    "วันพฤหัสบดี",
    "วันศุกร์",
    "วันเสาร์"
  ];

  return thaiDays[date.getDay()];
}


function updateDayFromDate() {
  drawDayInput.value = getThaiDayFromDate(drawDateInput.value);
}


function formatThaiDate(dateValue) {
  if (!dateValue) {
    return "-";
  }

  const dateParts = dateValue.split("-");

  if (dateParts.length !== 3) {
    return dateValue;
  }

  const year = Number(dateParts[0]) + 543;
  const month = dateParts[1];
  const day = dateParts[2];

  return `${day}/${month}/${year}`;
}


function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


function validateExactLength(value, requiredLength, label) {
  if (value.length !== requiredLength) {
    showToast(
      `${label} ต้องมี ${requiredLength} หลัก`,
      "warning"
    );

    return false;
  }

  return true;
}


function validateFormData(record) {
  if (!record.drawDate) {
    showToast("กรุณาเลือกวันที่ออกรางวัล", "warning");
    drawDateInput.focus();
    return false;
  }

  if (!record.drawDay) {
    showToast("กรุณาเลือกวันในสัปดาห์", "warning");
    drawDayInput.focus();
    return false;
  }

  if (
    !validateExactLength(
      record.firstPrize,
      6,
      "รางวัลที่ 1"
    )
  ) {
    firstPrizeInput.focus();
    return false;
  }

  if (
    !validateExactLength(
      record.lastTwo,
      2,
      "เลขท้าย 2 ตัว"
    )
  ) {
    lastTwoInput.focus();
    return false;
  }

  const threeDigitFields = [
    {
      value: record.frontThree1,
      label: "เลขหน้า 3 ตัว ชุดที่ 1",
      element: frontThree1Input
    },
    {
      value: record.frontThree2,
      label: "เลขหน้า 3 ตัว ชุดที่ 2",
      element: frontThree2Input
    },
    {
      value: record.lastThree1,
      label: "เลขท้าย 3 ตัว ชุดที่ 1",
      element: lastThree1Input
    },
    {
      value: record.lastThree2,
      label: "เลขท้าย 3 ตัว ชุดที่ 2",
      element: lastThree2Input
    }
  ];

  for (const field of threeDigitFields) {
    if (!validateExactLength(field.value, 3, field.label)) {
      field.element.focus();
      return false;
    }
  }

  return true;
}


function getFormData() {
  return {
    drawDate: drawDateInput.value,
    drawDay: drawDayInput.value,
    firstPrize: firstPrizeInput.value.trim(),
    lastTwo: lastTwoInput.value.trim(),
    frontThree1: frontThree1Input.value.trim(),
    frontThree2: frontThree2Input.value.trim(),
    lastThree1: lastThree1Input.value.trim(),
    lastThree2: lastThree2Input.value.trim(),
    note: noteInput.value.trim()
  };
}


function sortRecords(records) {
  return [...records].sort((recordA, recordB) => {
    return recordB.drawDate.localeCompare(recordA.drawDate);
  });
}


function renderRecords(records = lotteryRecords) {
  const sortedRecords = sortRecords(records);

  lotteryTableBody.innerHTML = "";

  recordCount.textContent = `${sortedRecords.length} รายการ`;

  if (sortedRecords.length === 0) {
    lotteryTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-message">
          ยังไม่มีข้อมูลที่บันทึก
        </td>
      </tr>
    `;

    return;
  }

  sortedRecords.forEach((record) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHtml(formatThaiDate(record.drawDate))}</td>

      <td>${escapeHtml(record.drawDay)}</td>

      <td>
        <strong>${escapeHtml(record.firstPrize)}</strong>
      </td>

      <td>
        <strong>${escapeHtml(record.lastTwo)}</strong>
      </td>

      <td>
        ${escapeHtml(record.frontThree1)}
        <br>
        ${escapeHtml(record.frontThree2)}
      </td>

      <td>
        ${escapeHtml(record.lastThree1)}
        <br>
        ${escapeHtml(record.lastThree2)}
      </td>

      <td>
        <div class="action-buttons">

          <button
            type="button"
            class="action-btn edit-btn"
            data-action="edit"
            data-id="${escapeHtml(record.id)}"
          >
            แก้ไข
          </button>

          <button
            type="button"
            class="action-btn share-btn"
            data-action="share"
            data-id="${escapeHtml(record.id)}"
          >
            แชร์
          </button>

          <button
            type="button"
            class="action-btn delete-btn"
            data-action="delete"
            data-id="${escapeHtml(record.id)}"
          >
            ลบ
          </button>

        </div>
      </td>
    `;

    lotteryTableBody.appendChild(row);
  });
}


function clearForm() {
  lotteryForm.reset();
  editIdInput.value = "";
  saveButton.textContent = "บันทึกข้อมูล";
  drawDateInput.focus();
}


function isDuplicateDate(dateValue, ignoredId = "") {
  return lotteryRecords.some((record) => {
    return (
      record.drawDate === dateValue &&
      record.id !== ignoredId
    );
  });
}


function handleFormSubmit(event) {
  event.preventDefault();

  const formData = getFormData();

  if (!validateFormData(formData)) {
    return;
  }

  const editId = editIdInput.value;

  if (isDuplicateDate(formData.drawDate, editId)) {
    const shouldContinue = window.confirm(
      "วันที่นี้มีข้อมูลอยู่แล้ว ต้องการบันทึกซ้ำหรือไม่?"
    );

    if (!shouldContinue) {
      return;
    }
  }

  if (editId) {
    const recordIndex = lotteryRecords.findIndex(
      (record) => record.id === editId
    );

    if (recordIndex === -1) {
      showToast("ไม่พบข้อมูลที่ต้องการแก้ไข", "error");
      return;
    }

    lotteryRecords[recordIndex] = {
      ...lotteryRecords[recordIndex],
      ...formData,
      updatedAt: new Date().toISOString()
    };

    if (saveRecords()) {
      renderRecords();
      clearForm();
      showToast("แก้ไขข้อมูลเรียบร้อยแล้ว", "success");
    }

    return;
  }

  const newRecord = {
    id: generateId(),
    ...formData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  lotteryRecords.push(newRecord);

  if (saveRecords()) {
    renderRecords();
    clearForm();
    showToast("บันทึกข้อมูลเรียบร้อยแล้ว", "success");
  }
}


function editRecord(recordId) {
  const record = lotteryRecords.find(
    (item) => item.id === recordId
  );

  if (!record) {
    showToast("ไม่พบข้อมูลที่ต้องการแก้ไข", "error");
    return;
  }

  editIdInput.value = record.id;
  drawDateInput.value = record.drawDate;
  drawDayInput.value = record.drawDay;
  firstPrizeInput.value = record.firstPrize;
  lastTwoInput.value = record.lastTwo;
  frontThree1Input.value = record.frontThree1;
  frontThree2Input.value = record.frontThree2;
  lastThree1Input.value = record.lastThree1;
  lastThree2Input.value = record.lastThree2;
  noteInput.value = record.note || "";

  saveButton.textContent = "บันทึกการแก้ไข";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  showToast("เปิดข้อมูลสำหรับแก้ไขแล้ว", "success");
}


function deleteRecord(recordId) {
  const record = lotteryRecords.find(
    (item) => item.id === recordId
  );

  if (!record) {
    showToast("ไม่พบข้อมูลที่ต้องการลบ", "error");
    return;
  }

  const confirmed = window.confirm(
    `ต้องการลบข้อมูลประจำวันที่ ${formatThaiDate(
      record.drawDate
    )} ใช่หรือไม่?`
  );

  if (!confirmed) {
    return;
  }

  lotteryRecords = lotteryRecords.filter(
    (item) => item.id !== recordId
  );

  if (saveRecords()) {
    renderRecords();
    clearForm();
    showToast("ลบข้อมูลเรียบร้อยแล้ว", "success");
  }
}


function createShareText(record) {
  let text = "";

  text += "หลานตาโน Lottery Stats\n";
  text += "ผลสลากกินแบ่งรัฐบาล\n";
  text += `วันที่ ${formatThaiDate(record.drawDate)}\n`;
  text += `${record.drawDay}\n\n`;
  text += `รางวัลที่ 1: ${record.firstPrize}\n`;
  text += `เลขท้าย 2 ตัว: ${record.lastTwo}\n`;
  text += `เลขหน้า 3 ตัว: ${record.frontThree1}, ${record.frontThree2}\n`;
  text += `เลขท้าย 3 ตัว: ${record.lastThree1}, ${record.lastThree2}`;

  if (record.note) {
    text += `\nหมายเหตุ: ${record.note}`;
  }

  return text;
}


async function shareRecord(recordId) {
  const record = lotteryRecords.find(
    (item) => item.id === recordId
  );

  if (!record) {
    showToast("ไม่พบข้อมูลที่ต้องการแชร์", "error");
    return;
  }

  const shareText = createShareText(record);

  try {
    if (navigator.share) {
      await navigator.share({
        title: "หลานตาโน Lottery Stats",
        text: shareText
      });

      showToast("แชร์ข้อมูลเรียบร้อยแล้ว", "success");
      return;
    }

    await navigator.clipboard.writeText(shareText);

    showToast(
      "อุปกรณ์นี้ไม่รองรับปุ่มแชร์ จึงคัดลอกข้อความให้แล้ว",
      "success"
    );
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    console.error("เกิดข้อผิดพลาดในการแชร์:", error);

    fallbackCopyText(shareText);
  }
}


function fallbackCopyText(text) {
  const temporaryTextarea = document.createElement("textarea");

  temporaryTextarea.value = text;
  temporaryTextarea.style.position = "fixed";
  temporaryTextarea.style.opacity = "0";

  document.body.appendChild(temporaryTextarea);

  temporaryTextarea.select();

  try {
    document.execCommand("copy");
    showToast("คัดลอกข้อความแล้ว", "success");
  } catch (error) {
    console.error("คัดลอกข้อความไม่สำเร็จ:", error);
    showToast("ไม่สามารถคัดลอกข้อความได้", "error");
  }

  temporaryTextarea.remove();
}


function searchRecords() {
  const keyword = searchInput.value
    .trim()
    .toLowerCase();

  if (!keyword) {
    renderRecords();
    showToast("แสดงข้อมูลทั้งหมดแล้ว", "success");
    return;
  }

  const filteredRecords = lotteryRecords.filter((record) => {
    const searchableText = [
      record.drawDate,
      formatThaiDate(record.drawDate),
      record.drawDay,
      record.firstPrize,
      record.lastTwo,
      record.frontThree1,
      record.frontThree2,
      record.lastThree1,
      record.lastThree2,
      record.note
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(keyword);
  });

  renderRecords(filteredRecords);

  if (filteredRecords.length === 0) {
    showToast("ไม่พบข้อมูลที่ค้นหา", "warning");
  } else {
    showToast(
      `พบข้อมูล ${filteredRecords.length} รายการ`,
      "success"
    );
  }
}


function showAllRecords() {
  searchInput.value = "";
  renderRecords();
  showToast("แสดงข้อมูลทั้งหมดแล้ว", "success");
}


function exportRecords() {
  if (lotteryRecords.length === 0) {
    showToast("ยังไม่มีข้อมูลสำหรับส่งออก", "warning");
    return;
  }

  const exportData = {
    appName: "หลานตาโน Lottery Stats",
    version: 1,
    exportedAt: new Date().toISOString(),
    records: lotteryRecords
  };

  const jsonText = JSON.stringify(exportData, null, 2);
  const fileBlob = new Blob(
    [jsonText],
    { type: "application/json" }
  );

  const downloadUrl = URL.createObjectURL(fileBlob);
  const link = document.createElement("a");

  const today = new Date();
  const fileDate = today
    .toISOString()
    .slice(0, 10);

  link.href = downloadUrl;
  link.download = `lottery-backup-${fileDate}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(downloadUrl);

  showToast("ส่งออกข้อมูลเรียบร้อยแล้ว", "success");
}


function openImportFile() {
  importFile.value = "";
  importFile.click();
}


async function importRecordsFromFile(event) {
  const selectedFile = event.target.files[0];

  if (!selectedFile) {
    return;
  }

  try {
    const fileText = await selectedFile.text();
    const parsedData = JSON.parse(fileText);

    let importedRecords = [];

    if (Array.isArray(parsedData)) {
      importedRecords = parsedData;
    } else if (
      parsedData &&
      Array.isArray(parsedData.records)
    ) {
      importedRecords = parsedData.records;
    } else {
      throw new Error("รูปแบบไฟล์ไม่ถูกต้อง");
    }

    const validRecords = importedRecords.filter(
      isValidImportedRecord
    );

    if (validRecords.length === 0) {
      throw new Error("ไม่พบข้อมูลสลากที่ถูกต้องในไฟล์");
    }

    const confirmed = window.confirm(
      `พบข้อมูล ${validRecords.length} รายการ\n\n` +
      "กด OK เพื่อรวมกับข้อมูลเดิม\n" +
      "ข้อมูลที่มีรหัสซ้ำจะถูกแทนที่"
    );

    if (!confirmed) {
      return;
    }

    const recordMap = new Map();

    lotteryRecords.forEach((record) => {
      recordMap.set(record.id, record);
    });

    validRecords.forEach((record) => {
      const normalizedRecord = {
        ...record,
        id: record.id || generateId(),
        note: record.note || "",
        updatedAt:
          record.updatedAt || new Date().toISOString(),
        createdAt:
          record.createdAt || new Date().toISOString()
      };

      recordMap.set(normalizedRecord.id, normalizedRecord);
    });

    lotteryRecords = Array.from(recordMap.values());

    if (saveRecords()) {
      renderRecords();
      showToast(
        `นำเข้าข้อมูล ${validRecords.length} รายการเรียบร้อยแล้ว`,
        "success"
      );
    }
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการนำเข้าข้อมูล:", error);

    showToast(
      "นำเข้าข้อมูลไม่สำเร็จ กรุณาตรวจสอบไฟล์ JSON",
      "error"
    );
  }
}


function isValidImportedRecord(record) {
  if (!record || typeof record !== "object") {
    return false;
  }

  const requiredFields = [
    "drawDate",
    "drawDay",
    "firstPrize",
    "lastTwo",
    "frontThree1",
    "frontThree2",
    "lastThree1",
    "lastThree2"
  ];

  return requiredFields.every((fieldName) => {
    return typeof record[fieldName] === "string";
  });
}


function handleTableClick(event) {
  const clickedButton = event.target.closest(
    "button[data-action]"
  );

  if (!clickedButton) {
    return;
  }

  const action = clickedButton.dataset.action;
  const recordId = clickedButton.dataset.id;

  if (action === "edit") {
    editRecord(recordId);
  }

  if (action === "share") {
    shareRecord(recordId);
  }

  if (action === "delete") {
    deleteRecord(recordId);
  }
}


function showToast(message, type = "") {
  toast.textContent = message;
  toast.className = "toast";

  if (type) {
    toast.classList.add(type);
  }

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  window.clearTimeout(showToast.timeoutId);

  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}


function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("sw.js");
      console.log("ลงทะเบียน Service Worker สำเร็จ");
    } catch (error) {
      console.error(
        "ลงทะเบียน Service Worker ไม่สำเร็จ:",
        error
      );
    }
  });
}


function setCurrentYear() {
  if (!currentYear) {
    return;
  }

  const buddhistYear = new Date().getFullYear() + 543;

  currentYear.textContent = buddhistYear;
}


lotteryForm.addEventListener(
  "submit",
  handleFormSubmit
);

clearButton.addEventListener(
  "click",
  clearForm
);

drawDateInput.addEventListener(
  "change",
  updateDayFromDate
);

searchButton.addEventListener(
  "click",
  searchRecords
);

showAllButton.addEventListener(
  "click",
  showAllRecords
);

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchRecords();
  }
});

lotteryTableBody.addEventListener(
  "click",
  handleTableClick
);

exportButton.addEventListener(
  "click",
  exportRecords
);

importButton.addEventListener(
  "click",
  openImportFile
);

importFile.addEventListener(
  "change",
  importRecordsFromFile
);


setupNumericInputs();
setCurrentYear();
renderRecords();
registerServiceWorker();