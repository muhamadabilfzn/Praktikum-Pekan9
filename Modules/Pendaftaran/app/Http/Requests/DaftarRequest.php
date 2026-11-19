<?php
namespace Modules\Pendaftaran\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
class DaftarRequest extends FormRequest {
    public function authorize(): bool { return $this->user() !== null; }
    public function rules(): array {
        $id = $this->route('daftar')?->id;
        return [
            'nama' => ['required','string','max:255'],
            'asal_sekolah' => ['required','string','max:255'],
            'prodi_tujuan' => ['required','string','max:255'],
            'email' => ['required','email','max:255',Rule::unique('daftars','email')->ignore($id)],
            'no_hp' => ['required','string','max:20'],
            'berkas' => ['nullable','file','mimes:jpg,jpeg,png,pdf','max:2048'],
        ];
    }
}
