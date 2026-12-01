<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('invoice_installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('number');
            $table->date('due_date');
            $table->decimal('amount', 12, 2);
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->timestamps();

            $table->index(['invoice_id', 'number']);
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->decimal('monthly_amount', 12, 2)->nullable()->after('balance_amount');
        });
    }

    public function down(): void
    {
        Schema::table('invoices', fn(Blueprint $t) => $t->dropColumn('monthly_amount'));
        Schema::dropIfExists('invoice_installments');
    }
};
