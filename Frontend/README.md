### Langkah 1
pada dir Frontend lakukan > npm install

### langkah 2
restore simpeg_db pada pgadmin

### langkah 3
buat user dengan admin role dengan menjalankan query yang ada di dir Backend/create_admin_user.sql pada pgadmin query tool

### langkah 4
generete password dari backend melalui terminal dengan masuk ke dir Backend lalu jalankan go run cmd/generate_password/main.go

### langkah 5
copy paste password yang didapatkan (yang hash) ke kolom password di t_pegawai di schema simpeg di pgadmin

### langkah 6
coba lakukan login