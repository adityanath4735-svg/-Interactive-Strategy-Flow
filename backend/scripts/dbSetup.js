const { query, pool } = require("../config/db");

async function run() {
  await query(`
    create table if not exists users (
      id bigserial primary key,
      name text not null,
      email text not null unique
    );
  `);

  await query(`
    create table if not exists files (
      id bigserial primary key,
      user_id bigint not null references users(id) on delete cascade,
      file_path text not null,
      original_name text not null,
      mime_type text not null,
      uploaded_at timestamptz not null default now()
    );
  `);

  await query(`
    do $$
    begin
      create type job_status as enum ('pending', 'processing', 'completed', 'failed');
    exception
      when duplicate_object then null;
    end $$;
  `);

  await query(`
    create table if not exists jobs (
      id uuid primary key,
      file_id bigint not null references files(id) on delete cascade,
      status job_status not null default 'pending',
      progress int not null default 0,
      attempt int not null default 0,
      error text null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);

  await query(`
    create table if not exists results (
      id bigserial primary key,
      job_id uuid not null unique references jobs(id) on delete cascade,
      word_count int not null,
      paragraph_count int not null,
      keywords jsonb not null,
      created_at timestamptz not null default now()
    );
  `);

  await query(`
    create table if not exists interests (
      id bigserial primary key,
      name text not null,
      email text not null,
      selected_step_id text not null,
      created_at timestamptz not null default now()
    );
  `);

  await query(`
    create index if not exists idx_jobs_file_id on jobs(file_id);
  `);
  await query(`
    create index if not exists idx_files_user_id on files(user_id);
  `);

  // Keep jobs.updated_at current
  await query(`
    create or replace function set_updated_at()
    returns trigger as $$
    begin
      new.updated_at = now();
      return new;
    end;
    $$ language plpgsql;
  `);
  await query(`
    drop trigger if exists trg_jobs_updated_at on jobs;
  `);
  await query(`
    create trigger trg_jobs_updated_at
    before update on jobs
    for each row execute function set_updated_at();
  `);
}

run()
  .then(async () => {
    await pool.end();
    console.log("DB setup complete");
  })
  .catch(async (err) => {
    console.error("DB setup failed", err);
    await pool.end();
    process.exit(1);
  });

