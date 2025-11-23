const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('toggleSidebar');
const navLinks = document.querySelectorAll('#sidebar .nav-link');
const sections = document.querySelectorAll('.content-section');

toggleBtn.addEventListener('click', () => {
  if (window.innerWidth < 992) {
    sidebar.classList.toggle('show');
    } else {
      sidebar.classList.toggle('collapsed');
    }
  });

window.addEventListener('resize', () => {
  if (window.innerWidth < 992) {
    sidebar.classList.remove('collapsed');
    sidebar.classList.remove('show');
  }
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    sections.forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(link.dataset.target);
    if (target) target.classList.add('active');
    if (window.innerWidth < 992) sidebar.classList.remove('show');
  });
});


// INVENTORY SCRIPTS
const items = [
    { id: 1, name: "Paracetamol", brand: "Biogesic", dosage: "500mg", desc: "Pain reliever and fever reducer", category: "Medicine", quantity: 120, expiration: "2026-03-15" },
    { id: 2, name: "Bandage Roll", brand: "MedWrap", dosage: "N/A", desc: "Elastic bandage for minor injuries", category: "First Aid", quantity: 45, expiration: "" },
    { id: 3, name: "Hydrogen Peroxide", brand: "GreenCross", dosage: "3%", desc: "Antiseptic solution", category: "First Aid", quantity: 0, expiration: "2025-12-10" },
  ];

  let editMode = false;

  function getStatus(quantity) {
    if (quantity === 0) return '<span class="badge bg-danger">Out of Stock</span>';
    if (quantity < 50) return '<span class="badge bg-warning text-dark">Low Stock</span>';
    return '<span class="badge bg-success">Available</span>';
  }

  function renderTable() {
    const tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";
    items.forEach((item) => {
      tableBody.innerHTML += `
        <tr>
          <td>${item.id}</td>
          <td>${getStatus(item.quantity)}</td>
          <td>${item.name}</td>
          <td>${item.brand}</td>
          <td>${item.dosage || "—"}</td>
          <td>${item.desc}</td>
          <td>${item.category}</td>
          <td>${item.quantity}</td>
          <td>${item.expiration || "—"}</td>
          <td>
            <button class="action-btn barcode-btn" title="Generate Barcode" onclick="generateBarcode(${item.id})">
              <i class="bi bi-upc"></i>
            </button>
            <button class="action-btn edit-btn" title="Edit Item" onclick="openEditModal(${item.id})">
              <i class="bi bi-pencil-square"></i>
            </button>
            <button class="action-btn delete-btn" title="Delete Item" onclick="deleteItem(${item.id})">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    });
  }

  function openAddModal() {
    editMode = false;
    document.getElementById("modalTitle").innerText = "Add Item";
    document.getElementById("itemForm").reset();
    document.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
    document.getElementById("itemId").value = "";
  }

  function openEditModal(id) {
    editMode = true;
    const item = items.find(i => i.id === id);
    if (!item) return;
    document.getElementById("modalTitle").innerText = "Edit Item";
    document.getElementById("itemId").value = item.id;
    document.getElementById("itemName").value = item.name;
    document.getElementById("itemBrand").value = item.brand;
    document.getElementById("itemDosage").value = item.dosage;
    document.getElementById("itemDesc").value = item.desc;
    document.getElementById("itemCategory").value = item.category;
    document.getElementById("itemQuantity").value = item.quantity;
    document.getElementById("itemExpiration").value = item.expiration;
    new bootstrap.Modal(document.getElementById("itemModal")).show();
  }

  function validateForm() {
    const requiredFields = ["itemName", "itemBrand", "itemDesc", "itemCategory", "itemQuantity"];
    let isValid = true;
    requiredFields.forEach(id => {
      const input = document.getElementById(id);
      if (!input.value.trim()) {
        input.classList.add("is-invalid");
        isValid = false;
      } else {
        input.classList.remove("is-invalid");
      }
    });
    return isValid;
  }

  function showToast(message, color = "success") {
  const toastContainer = document.getElementById("toastContainer");

  // Create a new toast dynamically
  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center text-bg-${color} border-0`;
  toastEl.role = "alert";
  toastEl.ariaLive = "assertive";
  toastEl.ariaAtomic = "true";
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  toastContainer.appendChild(toastEl);

  // Initialize and show the toast
  const toast = new bootstrap.Toast(toastEl, { delay: 2000 });
  toast.show();

  // Remove toast from DOM after it hides
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}


  function saveItem() {
    if (!validateForm()) return;
    const id = document.getElementById("itemId").value;
    const newItem = {
      id: editMode ? parseInt(id) : (items.length ? items[items.length - 1].id + 1 : 1),
      name: document.getElementById("itemName").value.trim(),
      brand: document.getElementById("itemBrand").value.trim(),
      dosage: document.getElementById("itemDosage").value.trim(),
      desc: document.getElementById("itemDesc").value.trim(),
      category: document.getElementById("itemCategory").value.trim(),
      quantity: parseInt(document.getElementById("itemQuantity").value) || 0,
      expiration: document.getElementById("itemExpiration").value
    };
    if (editMode) {
      const index = items.findIndex(i => i.id === newItem.id);
      items[index] = newItem;
      showToast("Item updated successfully!", "info");
    } else {
      items.push(newItem);
      showToast("Item added successfully!", "success");
    }
    renderTable();
    bootstrap.Modal.getInstance(document.getElementById("itemModal")).hide();
  }

  function deleteItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
      const index = items.findIndex(i => i.id === id);
      if (index > -1) items.splice(index, 1);
      renderTable();
      showToast("Item deleted successfully!", "danger");
    }
  }

  // Generate Barcode and auto-download as image
  function generateBarcode(id) {
    const item = items.find(i => i.id === id);
    if (!item) return;

    // Create an invisible canvas
    const canvas = document.createElement("canvas");

    // Generate barcode on canvas
    JsBarcode(canvas, item.id.toString(), {
      format: "CODE128",
      lineColor: "#000",
      width: 2,
      height: 80,
      displayValue: true,
      fontSize: 16
    });

    // Convert to image & download
    const link = document.createElement("a");
    link.download = `${item.name.replace(/\s+/g, "_")}_${item.brand.replace(/\s+/g, "_")}_${item.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    showToast(`Barcode generated and downloaded for ${item.name}`, "secondary");
  }

  renderTable();