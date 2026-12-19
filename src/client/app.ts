interface User { id: number; nama: string; email: string; umur: number | null; saldo: number | null }
function el<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Elemen ${id} tidak ditemukan`);
  return element as T;
}
const form = el<HTMLFormElement>('user-form');
const input = (id: string) => el<HTMLInputElement>(id);
const save = el<HTMLButtonElement>('save');
const dialog = el<HTMLDialogElement>('delete-dialog');
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2 });
let users: User[] = [];
let editing: number | null = null;
let deleting: number | null = null;
let loading = false;
function notice(message: string, error = false): void {
  const target = el('notice'); target.textContent = message; target.className = error ? 'error' : ''; target.hidden = false;
}
async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json' } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { message?: string };
    throw new Error(body.message ?? 'Permintaan gagal. Coba muat ulang.');
  }
  return response.status === 204 ? undefined as T : await response.json() as T;
}
function reset(): void {
  editing = null; form.reset(); input('id').disabled = false;
  el('form-title').textContent = 'Tambah user'; el('form-description').textContent = 'Lengkapi informasi pengguna baru.';
  save.textContent = '+ Tambah user'; el('cancel').hidden = true;
}
function render(): void {
  const query = input('search').value.trim().toLowerCase();
  const filtered = users.filter(u => `${u.id} ${u.nama} ${u.email}`.toLowerCase().includes(query));
  const tbody = el('users'); tbody.replaceChildren();
  for (const user of filtered) {
    const row = document.createElement('tr');
    const id = row.insertCell(); id.textContent = `#${user.id}`;
    const person = row.insertCell(); const name = document.createElement('strong'); name.textContent = user.nama;
    const email = document.createElement('small'); email.textContent = user.email; person.append(name, email);
    row.insertCell().textContent = user.umur === null ? '—' : `${user.umur} th`;
    row.insertCell().textContent = currency.format(user.saldo ?? 0);
    const actions = row.insertCell(); actions.className = 'actions';
    const edit = document.createElement('button'); edit.className = 'edit'; edit.textContent = 'Edit'; edit.setAttribute('aria-label', `Edit ${user.nama}`);
    edit.onclick = () => {
      editing = user.id; input('id').value = String(user.id); input('id').disabled = true;
      input('nama').value = user.nama; input('email').value = user.email;
      input('umur').value = user.umur === null ? '' : String(user.umur); input('saldo').value = String(user.saldo ?? 0);
      el('form-title').textContent = 'Edit user'; el('form-description').textContent = `Perbarui data pengguna #${user.id}.`;
      save.textContent = 'Simpan perubahan'; el('cancel').hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'center' }); input('nama').focus();
    };
    const remove = document.createElement('button'); remove.className = 'delete'; remove.textContent = 'Hapus'; remove.setAttribute('aria-label', `Hapus ${user.nama}`);
    remove.onclick = () => { deleting = user.id; el('delete-description').textContent = `Data ${user.nama} (#${user.id}) akan dihapus permanen.`; dialog.showModal(); };
    actions.append(edit, remove); tbody.append(row);
  }
  el('empty').hidden = filtered.length > 0;
  el('empty').querySelector('h3')!.textContent = query ? 'User tidak ditemukan' : 'Belum ada user';
  el('empty').querySelector('p')!.textContent = query ? 'Coba kata kunci lainnya.' : 'Tambahkan pengguna pertama melalui form di samping.';
  el('total').textContent = String(users.length); el('count').textContent = String(users.length);
  el('balance').textContent = currency.format(users.reduce((sum, u) => sum + (u.saldo ?? 0), 0));
  const ages = users.filter(u => u.umur !== null);
  el('average').textContent = ages.length ? `${(ages.reduce((sum, u) => sum + u.umur!, 0) / ages.length).toLocaleString('id-ID', { maximumFractionDigits: 1 })} tahun` : '—';
  el('results').textContent = `${filtered.length} ditampilkan`;
}
async function load(): Promise<void> {
  if (loading) return;
  loading = true; const refresh = el<HTMLButtonElement>('refresh'); refresh.disabled = true;
  try {
    users = await api<User[]>('/api/users'); render(); el('connection').textContent = '● Database terhubung';
  } catch (error) {
    notice(error instanceof Error ? error.message : 'Koneksi gagal.', true); el('connection').textContent = '● Koneksi bermasalah';
    el('empty').hidden = users.length > 0;
    el('empty').querySelector('h3')!.textContent = 'Gagal memuat data';
    el('empty').querySelector('p')!.textContent = 'Periksa server dan koneksi PostgreSQL, lalu muat ulang.';
  } finally { loading = false; refresh.disabled = false; }
}
form.addEventListener('submit', async event => {
  event.preventDefault(); if (!form.reportValidity()) return;
  const nama = input('nama').value.trim();
  if (!nama) { notice('Nama wajib diisi.', true); input('nama').focus(); return; }
  save.disabled = true;
  const wasEditing = editing !== null;
  try {
    await api<User>(wasEditing ? `/api/users/${editing}` : '/api/users', {
      method: wasEditing ? 'PUT' : 'POST',
      body: JSON.stringify({ id: Number(input('id').value), nama, email: input('email').value.trim(), umur: input('umur').value === '' ? null : Number(input('umur').value), saldo: Number(input('saldo').value) }),
    });
    reset(); notice(wasEditing ? 'Perubahan user berhasil disimpan.' : 'User berhasil ditambahkan.'); await load();
  } catch (error) { notice(error instanceof Error ? error.message : 'Gagal menyimpan user.', true); }
  finally { save.disabled = false; }
});
el('cancel').onclick = reset;
el('refresh').onclick = () => { el('notice').hidden = true; void load(); };
input('search').addEventListener('input', render);
el('delete-cancel').onclick = () => dialog.close();
el('delete-confirm').onclick = async () => {
  if (deleting === null) return;
  const button = el<HTMLButtonElement>('delete-confirm'); button.disabled = true;
  try {
    await api<void>(`/api/users/${deleting}`, { method: 'DELETE' });
    if (editing === deleting) reset(); dialog.close(); notice('User berhasil dihapus.'); await load();
  } catch (error) { dialog.close(); notice(error instanceof Error ? error.message : 'Gagal menghapus user.', true); }
  finally { button.disabled = false; deleting = null; }
};
void load();
