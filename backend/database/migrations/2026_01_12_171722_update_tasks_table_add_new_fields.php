<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            // Add user_id foreign key (not nullable - all tasks must belong to a user)
            $table->foreignId('user_id')->after('id')->constrained()->onDelete('cascade');
            
            // Add status column first (before migrating data)
            $table->enum('status', ['to_do', 'in_progress', 'completed', 'canceled'])
                  ->default('to_do')
                  ->after('description');
            
            // Add priority column
            $table->enum('priority', ['high', 'medium', 'low'])
                  ->default('medium')
                  ->after('status');
            
            // Add category column
            $table->enum('category', ['personal', 'work', 'other'])
                  ->default('personal')
                  ->after('priority');
            
            // Add due_date column
            $table->date('due_date')->nullable()->after('category');
        });

        // Migrate existing completed data to status (now that status column exists)
        if (Schema::hasColumn('tasks', 'completed')) {
            DB::table('tasks')->where('completed', true)->update(['status' => 'completed']);
            DB::table('tasks')->where('completed', false)->update(['status' => 'to_do']);
        }

        // Remove the old completed column
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropColumn('completed');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            // Add back completed column first
            $table->boolean('completed')->default(false)->after('description');
        });

        // Migrate status back to completed
        DB::table('tasks')->where('status', 'completed')->update(['completed' => true]);
        DB::table('tasks')->where('status', '!=', 'completed')->update(['completed' => false]);

        // Remove new columns
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropColumn(['user_id', 'status', 'priority', 'category', 'due_date']);
        });
    }
};
