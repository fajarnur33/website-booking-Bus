const dataBus = [
    { id: 1, nama: "Rosalia Super Top", harga: 350000, tipe: "First Class 2-1" },
    { id: 2, nama: "Rosalia Executive Plus", harga: 275000, tipe: "Executive 2-2" },
    { id: 3, nama: "Rosalia Double Decker", harga: 450000, tipe: "Luxury VVIP" }
];

let keranjang = [];
let selectedBus = null;
let selectedSeats = [];

function showSection(id) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    if(document.getElementById('nav-'+id)) document.getElementById('nav-'+id).classList.add('active');
}

document.getElementById('search-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const list = document.getElementById('bus-list');
    list.innerHTML = '';
    dataBus.forEach(bus => {
        const div = document.createElement('div');
        div.className = 'bus-card';
        div.innerHTML = `<h4>${bus.nama}</h4><p>${bus.tipe}</p><div class="price">Rp ${bus.harga.toLocaleString()}</div>
            <button class="btn-checkout" onclick="openSeatModal(${bus.id})">PILIH KURSI</button>`;
        list.appendChild(div);
    });
    showSection('pilihan-bis');
});

function openSeatModal(id) {
    selectedBus = dataBus.find(b => b.id === id);
    selectedSeats = [];
    const key = `booked_${id}_${document.getElementById('asal').value}_${document.getElementById('tujuan').value}_${document.getElementById('tanggal').value}`;
    const booked = JSON.parse(localStorage.getItem(key) || "[]");

    document.getElementById('modal-bus-name').innerText = selectedBus.nama;
    const container = document.getElementById('seats-container');
    container.innerHTML = '';
    
    for (let i = 1; i <= 20; i++) {
        const isOccupied = booked.includes(i);
        const s = document.createElement('div');
        s.className = `seat ${isOccupied ? 'occupied' : 'available'}`;
        s.innerText = i;
        if (!isOccupied) s.onclick = () => {
            if(selectedSeats.includes(i)) {
                selectedSeats = selectedSeats.filter(x => x !== i);
                s.classList.remove('selected');
            } else {
                selectedSeats.push(i);
                s.classList.add('selected');
            }
            document.getElementById('selected-seat-display').innerText = selectedSeats.length ? selectedSeats.join(', ') : '-';
            document.getElementById('subtotal-display').innerText = `Rp ${(selectedSeats.length * selectedBus.harga).toLocaleString()}`;
            document.getElementById('confirm-seat-btn').disabled = selectedSeats.length === 0;
        };
        container.appendChild(s);
    }
    document.getElementById('seat-modal').style.display = 'block';
}

function closeSeatModal() { document.getElementById('seat-modal').style.display = 'none'; }

function konfirmasiKursi() {
    selectedSeats.forEach(s => {
        keranjang.push({ 
            ...selectedBus, 
            kursi: s, 
            asal: document.getElementById('asal').value, 
            tujuan: document.getElementById('tujuan').value, 
            tanggal: document.getElementById('tanggal').value 
        });
    });
    updateCart();
    closeSeatModal();
    showSection('keranjang');
}

function updateCart() {
    document.getElementById('cart-count').innerText = keranjang.length;
    const list = document.getElementById('cart-items');
    if(!keranjang.length) {
        list.innerHTML = '<div style="padding:40px; text-align:center;">Keranjang Kosong</div>';
        document.getElementById('cart-summary').style.display = 'none';
        return;
    }
    document.getElementById('cart-summary').style.display = 'block';
    list.innerHTML = keranjang.map((item, index) => `
        <div class="cart-item">
            <div><strong>${item.nama}</strong><br><small>Kursi ${item.kursi} | ${item.tanggal}</small></div>
            <div style="display:flex; align-items:center; gap:10px;">
                <span>Rp ${item.harga.toLocaleString()}</span>
                <button class="btn-remove" onclick="hapusItem(${index})"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    const total = keranjang.reduce((s,i) => s + i.harga, 0);
    document.getElementById('total-price').innerText = `Rp ${total.toLocaleString()}`;
}

function hapusItem(index) {
    if(confirm("Batalkan tiket ini?")) {
        keranjang.splice(index, 1);
        updateCart();
    }
}

function prosesCheckout() {
    const bank = document.getElementById('bank-select').value;
    const va = "88012" + Math.floor(Math.random() * 1000000);
    if(confirm(`Bayar via ${bank} (VA: ${va})?`)) {
        // Simpan ke storage (Simulasi kursi terisi)
        keranjang.forEach(item => {
            const key = `booked_${item.id}_${item.asal}_${item.tujuan}_${item.tanggal}`;
            let b = JSON.parse(localStorage.getItem(key) || "[]");
            b.push(item.kursi);
            localStorage.setItem(key, JSON.stringify(b));
        });
        downloadTicket(bank, va);
        keranjang = []; updateCart(); showSection('home');
    }
}

function downloadTicket(bank, va) {
    const total = keranjang.reduce((s,i) => s+i.harga, 0);
    let html = `<div style="border:5px solid #003366; padding:30px; border-radius:10px;">
        <h1 style="color:#003366; text-align:center;">E-TICKET ROSALIA BUS</h1><hr>
        <p><strong>No. VA:</strong> ${va} (${bank})</p>
        <p><strong>Waktu Bayar:</strong> ${new Date().toLocaleString()}</p><hr>
        <table style="width:100%; border-collapse:collapse; margin:20px 0;">
            <tr style="background:#eee;">
                <th style="padding:10px; text-align:left;">Armada</th>
                <th>Rute</th>
                <th>Kursi</th>
                <th style="text-align:right;">Harga</th>
            </tr>`;
    keranjang.forEach(i => {
        html += `<tr><td style="padding:10px;">${i.nama}</td><td style="text-align:center;">${i.asal}-${i.tujuan}</td><td style="text-align:center;">${i.kursi}</td><td style="text-align:right;">Rp ${i.harga.toLocaleString()}</td></tr>`;
    });
    html += `</table><hr><h2 style="text-align:right; color:#ed1c24;">TOTAL: Rp ${total.toLocaleString()}</h2></div>`;
    
    document.getElementById('print-content').innerHTML = html;
    document.getElementById('print-area').style.display = 'block';
    
    const opt = { margin: 10, filename: `Tiket_Astra_${va}.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
    
    html2pdf().from(document.getElementById('ticket-container')).set(opt).save().then(() => {
        document.getElementById('print-area').style.display = 'none';
        alert("E-Ticket berhasil didownload!");
    });
}