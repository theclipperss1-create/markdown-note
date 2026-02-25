/* ============================================
   MINIMALIST MARKDOWN NOTE - Main JavaScript
   ============================================ */

/**
 * APLIKASI MARKDOWN NOTE DENGAN FITUR:
 * - Split-view sync (Editor ↔ Preview)
 * - Smart auto-save ke localStorage
 * - Character & word counter
 * - Export ke file .md
 * - Dark mode toggle
 * - Prism.js syntax highlighting
 */

// ============================================
// DOM ELEMENTS - Mengambil referensi elemen HTML
// ============================================
const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const themeToggle = document.getElementById('theme-toggle');
const exportBtn = document.getElementById('export-btn');
const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const saveStatus = document.getElementById('save-status');
const prismLight = document.getElementById('prism-light');
const prismDark = document.getElementById('prism-dark');

// ============================================
// KONFIGURASI MARKED.JS
// ============================================
// Mengatur opsi untuk parser markdown
marked.setOptions({
    // Mengaktifkan line breaks (enter = <br>)
    breaks: true,
    // Mengaktifkan GFM (GitHub Flavored Markdown)
    gfm: true,
    // Fungsi untuk highlight code dengan Prism.js
    highlight: function(code, lang) {
        // Cek jika bahasa didukung oleh Prism
        if (Prism.languages[lang]) {
            return Prism.highlight(code, Prism.languages[lang], lang);
        }
        // Jika tidak, return code apa adanya
        return code;
    }
});

// ============================================
// FUNGSI: Render Markdown ke HTML
// ============================================
/**
 * Mengubah teks markdown menjadi HTML dan menampilkannya di panel preview
 * @param {string} markdown - Teks markdown yang akan dikonversi
 */
function renderMarkdown(markdown) {
    // Parse markdown menggunakan marked.js
    const html = marked.parse(markdown || '');
    // Update konten preview
    preview.innerHTML = html;
    
    // Jalankan Prism.js untuk syntax highlighting pada code blocks
    Prism.highlightAllUnder(preview);
}

// ============================================
// FUNGSI: Update Counter (Karakter & Kata)
// ============================================
/**
 * Menghitung dan menampilkan jumlah karakter dan kata dari teks editor
 */
function updateCounters() {
    // Ambil teks dari editor
    const text = editor.value;
    
    // Hitung jumlah karakter (semua karakter termasuk spasi)
    const characters = text.length;
    
    // Hitung jumlah kata
    // Trim() menghapus spasi di awal/akhir, split(/\s+/) memisahkan berdasarkan spasi
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    
    // Update tampilan di footer
    charCount.textContent = characters.toLocaleString();
    wordCount.textContent = words.toLocaleString();
}

// ============================================
// FUNGSI: Auto-Save ke LocalStorage
// ============================================
// Variabel untuk menyimpan timer debounce
let saveTimeout;

/**
 * Menyimpan konten editor ke localStorage dengan delay (debounce)
 * agar tidak menyimpan terlalu sering saat mengetik
 */
function autoSave() {
    // Clear timer sebelumnya jika user masih mengetik
    clearTimeout(saveTimeout);
    
    // Set timer baru - simpan setelah 500ms user berhenti mengetik
    saveTimeout = setTimeout(() => {
        // Simpan konten editor ke localStorage
        localStorage.setItem('markdown-note-content', editor.value);
        
        // Tampilkan indikator "Saved"
        showSaveStatus();
    }, 500);
}

/**
 * Menampilkan indikator "Saved" di footer untuk beberapa detik
 */
function showSaveStatus() {
    // Tambahkan class visible untuk menampilkan status
    saveStatus.classList.add('visible');
    
    // Sembunyikan setelah 2 detik
    setTimeout(() => {
        saveStatus.classList.remove('visible');
    }, 2000);
}

// ============================================
// FUNGSI: Load Konten dari LocalStorage
// ============================================
/**
 * Memuat konten yang tersimpan dari localStorage saat aplikasi dibuka
 */
function loadSavedContent() {
    // Ambil konten dari localStorage
    const savedContent = localStorage.getItem('markdown-note-content');
    
    // Jika ada konten tersimpan, masukkan ke editor
    if (savedContent) {
        editor.value = savedContent;
        // Render markdown ke preview
        renderMarkdown(savedContent);
        // Update counters
        updateCounters();
    } else {
        // Jika tidak ada, tampilkan contoh default
        const defaultContent = `# Welcome to Markdown Note ✨

Start writing your **minimalist** notes here...

## Features

- 🎨 **Apple-style Design** - Clean and modern UI
- 🔄 **Real-time Preview** - See your markdown as you type
- 💾 **Auto-save** - Never lose your work
- 🌙 **Dark Mode** - Easy on the eyes
- 📊 **Word Counter** - Track your writing progress
- 📥 **Export** - Download as .md file

## Code Example

\`\`\`javascript
// Syntax highlighting with Prism.js
function greet(name) {
    return \`Hello, \${name}!\`;
}

console.log(greet('World'));
\`\`\`

## Quote

> Simplicity is the ultimate sophistication.
> — Leonardo da Vinci

---

Happy writing! 📝
`;
        editor.value = defaultContent;
        renderMarkdown(defaultContent);
        updateCounters();
    }
}

// ============================================
// FUNGSI: Toggle Dark Mode
// ============================================
/**
 * Mengganti tema antara light mode dan dark mode
 */
function toggleTheme() {
    // Cek tema saat ini
    const currentTheme = document.documentElement.getAttribute('data-theme');
    
    if (currentTheme === 'dark') {
        // Ganti ke light mode
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('markdown-note-theme', 'light');
        // Ganti stylesheet Prism.js
        prismLight.disabled = false;
        prismDark.disabled = true;
    } else {
        // Ganti ke dark mode
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('markdown-note-theme', 'dark');
        // Ganti stylesheet Prism.js
        prismLight.disabled = true;
        prismDark.disabled = false;
    }
}

/**
 * Memuat tema yang tersimpan dari localStorage
 */
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('markdown-note-theme');
    
    // Jika user pernah memilih tema, gunakan tema tersebut
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Update Prism.js stylesheet
        if (savedTheme === 'dark') {
            prismLight.disabled = true;
            prismDark.disabled = false;
        } else {
            prismLight.disabled = false;
            prismDark.disabled = true;
        }
    } else {
        // Cek preferensi sistem operasi
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
            prismLight.disabled = true;
            prismDark.disabled = false;
        }
    }
}

// ============================================
// FUNGSI: Export ke File .md
// ============================================
/**
 * Mengunduh konten editor sebagai file markdown (.md)
 */
function exportMarkdown() {
    // Ambil konten dari editor
    const content = editor.value;
    
    // Buat Blob dari konten (objek binary untuk file)
    const blob = new Blob([content], { type: 'text/markdown' });
    
    // Buat URL sementara untuk Blob
    const url = URL.createObjectURL(blob);
    
    // Buat elemen <a> untuk download
    const a = document.createElement('a');
    a.href = url;
    // Generate nama file dengan timestamp
    const timestamp = new Date().toISOString().slice(0, 10);
    a.download = `note-${timestamp}.md`;
    
    // Klik elemen <a> secara programatis untuk memulai download
    document.body.appendChild(a);
    a.click();
    
    // Bersihkan setelah download
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ============================================
// EVENT LISTENERS - Menambahkan interaksi
// ============================================

// 1. Event saat user mengetik di editor
editor.addEventListener('input', () => {
    // Render markdown ke preview secara real-time
    renderMarkdown(editor.value);
    // Update counter karakter dan kata
    updateCounters();
    // Auto-save ke localStorage
    autoSave();
});

// 2. Event klik tombol toggle tema
themeToggle.addEventListener('click', toggleTheme);

// 3. Event klik tombol export
exportBtn.addEventListener('click', exportMarkdown);

// 4. Event keyboard shortcut (Ctrl/Cmd + S untuk save manual)
editor.addEventListener('keydown', (e) => {
    // Cek jika user menekan Ctrl+S atau Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        // Mencegah action default browser (save webpage)
        e.preventDefault();
        // Simpan langsung dan tampilkan status
        localStorage.setItem('markdown-note-content', editor.value);
        showSaveStatus();
    }
    
    // Tab support - jika user tekan Tab, insert 2 spasi
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        // Insert 2 spasi di posisi kursor
        editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
        // Pindahkan kursor ke setelah spasi
        editor.selectionStart = editor.selectionEnd = start + 2;
        // Trigger input event untuk update preview
        editor.dispatchEvent(new Event('input'));
    }
});

// ============================================
// INISIALISASI APLIKASI
// ============================================
/**
 * Fungsi yang dijalankan saat halaman selesai dimuat
 */
function init() {
    // Load tema yang tersimpan
    loadSavedTheme();
    // Load konten yang tersimpan
    loadSavedContent();
    // Fokus ke editor untuk langsung mengetik
    editor.focus();
}

// Jalankan init saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', init);
