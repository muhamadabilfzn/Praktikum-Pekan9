import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiFetch } from '../../../../Peminjaman/resources/js/lib/http';
type Fields = { nama: string; asal_sekolah: string; prodi_tujuan: string; email: string; no_hp: string };
type Item = Fields & { id: number; berkas_url: string | null };
const empty: Fields = { nama: '', asal_sekolah: '', prodi_tujuan: '', email: '', no_hp: '' };
const labels: Record<keyof Fields, string> = { nama: 'Nama', asal_sekolah: 'Asal Sekolah', prodi_tujuan: 'Prodi Tujuan', email: 'Email', no_hp: 'Nomor HP' };
const keys = Object.keys(labels) as (keyof Fields)[];
export default function PendaftaranIndex() {
 const [items,setItems] = useState<Item[]>([]);
 const [form,setForm] = useState<Fields>(empty);
 const [file,setFile] = useState<File|null>(null);
 const [editing,setEditing] = useState<number|null>(null);
 const [errors,setErrors] = useState<Record<string,string>>({});
 const [notice,setNotice] = useState('');
 const [search,setSearch] = useState('');
 const [busy,setBusy] = useState(false);
 const load = useCallback(async () => { const r=await apiFetch<Item[]>('/pendaftaran/data'); if(r.ok && Array.isArray(r.data)) setItems(r.data); else setNotice(r.message ?? 'Gagal memuat data.'); },[]);
 useEffect(()=>{void load();},[load]);
 const reset=()=>{setForm(empty);setEditing(null);setFile(null);setErrors({});};
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();setBusy(true);setNotice('');setErrors({});
  const data=new FormData();keys.forEach(k=>data.append(k,form[k]));if(file)data.append('berkas',file);
  const r=await apiFetch(editing===null?'/pendaftaran':`/pendaftaran/${editing}`,{method:'POST',body:data});setBusy(false);
  if(!r.ok){setErrors(r.errors);setNotice(r.message ?? 'Gagal menyimpan.');return;}
  setNotice(r.message ?? 'Berhasil disimpan.');reset();await load();
 };
 const remove=async(item:Item)=>{if(!window.confirm(`Hapus ${item.nama}?`))return;const r=await apiFetch(`/pendaftaran/${item.id}`,{method:'DELETE'});setNotice(r.message ?? 'Selesai.');if(r.ok)await load();};
 const edit=(item:Item)=>{setEditing(item.id);setForm({nama:item.nama,asal_sekolah:item.asal_sekolah,prodi_tujuan:item.prodi_tujuan,email:item.email,no_hp:item.no_hp});setErrors({});setFile(null);window.scrollTo({top:0,behavior:'smooth'});};
 const filtered=items.filter(item=>keys.some(k=>item[k].toLowerCase().includes(search.toLowerCase())));
 return <div className="space-y-6 p-4 md:p-6"><Head title="Pendaftaran"/><h1 className="text-2xl font-semibold">Pendaftaran Mahasiswa</h1><p>CRUD AJAX dan upload berkas — Modul 9</p>
 {notice && <p role="status" className="rounded border p-3">{notice}</p>}
 <form onSubmit={submit} className="space-y-4 rounded-lg border p-4"><h2 className="font-semibold">{editing===null?'Tambah Pendaftar':'Edit Pendaftar'}</h2><div className="grid gap-4 md:grid-cols-2">{keys.map(k=><div key={k} className="space-y-2"><Label htmlFor={k}>{labels[k]}</Label><Input id={k} required type={k==='email'?'email':'text'} value={form[k]} onChange={e=>setForm(v=>({...v,[k]:e.target.value}))}/>{errors[k]&&<p className="text-sm text-destructive">{errors[k]}</p>}</div>)}</div>
 <Label htmlFor="berkas">Berkas pendukung (JPG/PNG/PDF, maksimal 2 MB)</Label><Input id="berkas" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e=>setFile(e.target.files?.[0]??null)}/>{errors.berkas&&<p className="text-sm text-destructive">{errors.berkas}</p>}
 <div className="flex gap-2"><Button type="submit" disabled={busy}>{busy?'Menyimpan...':editing===null?'Tambah':'Simpan Perubahan'}</Button>{editing!==null&&<Button type="button" variant="outline" onClick={reset}>Batal</Button>}</div></form>
 <h2 className="font-semibold">Daftar Pendaftar</h2><Input aria-label="Cari pendaftar" placeholder="Cari data pendaftar..." value={search} onChange={e=>setSearch(e.target.value)}/>
 <div className="overflow-x-auto rounded-lg border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr>{keys.map(k=><th className="p-3" key={k}>{labels[k]}</th>)}<th className="p-3">Berkas</th><th className="p-3">Aksi</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id} className="border-t">{keys.map(k=><td key={k} className="p-3">{item[k]}</td>)}<td className="p-3">{item.berkas_url?<a className="underline" href={item.berkas_url} target="_blank" rel="noreferrer">Buka</a>:'—'}</td><td className="space-x-2 whitespace-nowrap p-3"><Button size="sm" variant="outline" onClick={()=>edit(item)}>Edit</Button><Button size="sm" variant="destructive" onClick={()=>void remove(item)}>Hapus</Button></td></tr>)}{filtered.length===0&&<tr><td className="p-4 text-center" colSpan={7}>Belum ada data.</td></tr>}</tbody></table></div></div>;
}
