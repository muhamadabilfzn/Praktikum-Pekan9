<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Autoload namespace setiap modul HMVC yang disimpan dalam Modules/*/app.
        spl_autoload_register(static function (string $class): void {
            if (!str_starts_with($class, 'Modules\\')) {
                return;
            }
            $parts = explode('\\', $class);
            $module = $parts[1] ?? '';
            $relative = implode('/', array_slice($parts, 2));
            $path = str_starts_with($relative, "Database/")
                ? base_path("Modules/{$module}/database/".substr($relative, 9).".php")
                : base_path("Modules/{$module}/app/{$relative}.php");
            if (!is_file($path) && str_starts_with($relative, "Database/Seeders/")) {
                $path = base_path("Modules/{$module}/database/seeders/".substr($relative, 17).".php");
            }
            if (is_file($path)) {
                require_once $path;
            }
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        // Route dan migration milik modul dibaca oleh aplikasi utama.
        if (! $this->app->routesAreCached()) {
            foreach (glob(base_path('Modules/*/routes/web.php')) ?: [] as $routeFile) {
                \Illuminate\Support\Facades\Route::middleware('web')->group($routeFile);
            }
        }
        foreach (glob(base_path('Modules/*/database/migrations')) ?: [] as $migrationDir) {
            $this->loadMigrationsFrom($migrationDir);
        }
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
