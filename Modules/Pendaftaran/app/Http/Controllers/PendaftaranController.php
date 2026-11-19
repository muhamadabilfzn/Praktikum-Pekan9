<?php
namespace Modules\Pendaftaran\Http\Controllers;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Pendaftaran\Http\Requests\DaftarRequest;
use Modules\Pendaftaran\Models\Daftar;
class PendaftaranController extends Controller {
    public function index(): Response { return Inertia::render('Pendaftaran::index'); }
    public function getData(): JsonResponse { return response()->json(Daftar::latest()->get()); }
    public function store(DaftarRequest $request): JsonResponse {
        $data = $request->safe()->except('berkas');
        if ($request->hasFile('berkas')) $data['berkas'] = $request->file('berkas')->store('berkas_pendaftaran','public');
        Daftar::create($data);
        return response()->json(['success'=>'Pendaftaran berhasil ditambahkan.'],201);
    }
    public function edit(Daftar $daftar): JsonResponse { return response()->json($daftar); }
    public function update(DaftarRequest $request, Daftar $daftar): JsonResponse {
        $data = $request->safe()->except('berkas');
        if ($request->hasFile('berkas')) {
            $newPath = $request->file('berkas')->store('berkas_pendaftaran','public');
            if ($daftar->berkas) Storage::disk('public')->delete($daftar->berkas);
            $data['berkas'] = $newPath;
        }
        $daftar->update($data);
        return response()->json(['success'=>'Pendaftaran berhasil diperbarui.']);
    }
    public function destroy(Daftar $daftar): JsonResponse {
        if ($daftar->berkas) Storage::disk('public')->delete($daftar->berkas);
        $daftar->delete();
        return response()->json(['success'=>'Pendaftaran berhasil dihapus.']);
    }
}
