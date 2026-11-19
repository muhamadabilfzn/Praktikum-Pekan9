<?php
namespace Modules\Pendaftaran\Models;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
class Daftar extends Model {
    protected $table = 'daftars';
    protected $fillable = ['nama','asal_sekolah','prodi_tujuan','email','no_hp','berkas'];
    protected $appends = ['berkas_url'];
    protected function berkasUrl(): Attribute {
        return Attribute::get(fn (): ?string => $this->berkas ? '/storage/'.$this->berkas : null);
    }
}
