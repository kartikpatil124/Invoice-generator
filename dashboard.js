const dashboard = {
    // (A) LOAD INVOICES FROM LOCAL STORAGE
    init: () => {
        const list = document.getElementById("invoice-list");
        list.innerHTML = "";

        const storedInvoices = localStorage.getItem("invoices");
        if (!storedInvoices || JSON.parse(storedInvoices).length === 0) {
            list.innerHTML = `<div class="empty-state">NO TRANSACTIONS RECORDED</div>`;
            return;
        }

        const invoices = JSON.parse(storedInvoices);
        const table = document.createElement("table");
        table.className = "db-table";

        // Header
        table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>DATE</th>
          <th>CLIENT</th>
          <th>VALUE</th>
          <th>ACTIONS</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

        const tbody = table.querySelector("tbody");

        // Rows
        invoices.forEach((inv, index) => {
            // Calculate Total
            let total = 0;
            inv.items.forEach(item => {
                total += parseFloat(item[0]) * parseFloat(item[2]); // qty * price
            });

            const tr = document.createElement("tr");
            tr.innerHTML = `
        <td style="color: var(--primary-accent)">${inv.num}</td>
        <td>${inv.date}</td>
        <td style="color: var(--text-secondary)">${inv.bill.split('\n')[0]}</td> 
        <td style="color: var(--success-color)">$${total.toFixed(2)}</td>
        <td class="actions-cell">
          <button class="btn-small" onclick="dashboard.load(${index})">EDIT</button>
          <button class="btn-small" onclick="dashboard.print(${index}, this)">PRINT</button>
          <button class="btn-small" style="color: var(--danger-color); border-color: var(--danger-color);" onclick="dashboard.delete(${index})">DEL</button>
          <button class="btn-small" onclick="dashboard.save(${index})">JSON</button>
        </td>
      `;
            tbody.appendChild(tr);
        });

        list.appendChild(table);
    },

    // (B) LOAD INVOICE INTO EDITOR
    load: (index) => {
        localStorage.setItem("current_edit_index", index);
        location.href = `invoice.html?id=${index}`;
    },

    // (C) DELETE INVOICE
    delete: (index) => {
        if (confirm("DELETE THIS TRANSACTION RECORD?")) {
            const invoices = JSON.parse(localStorage.getItem("invoices"));
            invoices.splice(index, 1);
            localStorage.setItem("invoices", JSON.stringify(invoices));
            dashboard.init();
        }
    },

    // (D) PRINT INVOICE FROM DASHBOARD
    print: (index) => {
        const invoices = JSON.parse(localStorage.getItem("invoices"));
        const inv = invoices[index];

        // Calculate total for print
        let total = 0;
        inv.items.forEach(item => {
            total += parseFloat(item[0]) * parseFloat(item[2]);
        });

        // Open print page and inject data manually
        let page = window.open("print.html");
        page.onload = () => {
            // (I2-1) INVOICE
            page.document.getElementById("billto").innerHTML = "<strong>BILL TO:</strong><br>" + inv.bill.replace(/\n/g, "<br>");
            page.document.getElementById("inNum").innerHTML = "<strong>INVOICE #: </strong>" + inv.num;
            page.document.getElementById("inDate").innerHTML = "<strong>DATE: </strong>" + inv.date;

            // (I2-2) ITEMS
            const itemsList = page.document.getElementById("items");
            // Header is already there, create rows
            inv.items.forEach(itemData => {
                const qty = itemData[0];
                const name = itemData[1];
                const price = itemData[2];

                const row = document.createElement("div");
                row.className = "irow";
                row.style.display = "grid";
                row.style.gridTemplateColumns = "80px auto 120px";
                row.style.padding = "10px";
                row.style.borderBottom = "1px solid #d9d9d9";

                row.innerHTML = `
          <div>${qty}</div>
          <div>${name}</div>
          <div>${price}</div>
        `;
                itemsList.appendChild(row);
            });

            // (I2-3) TOTALS
            page.document.getElementById("totals").innerHTML = "TOTAL VALUE: $" + total.toFixed(2);

            // (I2-4) PRINT INVOICE
            page.print();
        };
    },

    // (E) SAVE JSON
    save: (index) => {
        const invoices = JSON.parse(localStorage.getItem("invoices"));
        const inv = invoices[index];

        const url = window.URL.createObjectURL(
            new Blob([JSON.stringify(inv)], { type: "application/json" })
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = `invoice-${inv.num}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
    }
};

window.addEventListener("load", dashboard.init);
