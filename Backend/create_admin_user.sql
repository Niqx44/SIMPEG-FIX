-- Create admin user with correct password hash
-- Password: admin123

-- Step 1: Insert admin pegawai
INSERT INTO simpeg.t_pegawai (
    nip, 
    nama, 
    email, 
    password, 
    no_hp, 
    created_at, 
    updated_at, 
    is_active, 
    status_pegawai, 
    alamat
) VALUES (
    '000001',
    'Administrator',
    'admin@simpeg.local',
    '$2a$10$rafC16VmMz9W2nF6xMoezOfm4O3PLC3HAuFCKM1ktui9Nl1cb6JxS', -- admin123
    '081234567890',
    NOW(),
    NOW(),
    true,
    'Aktif',
    'Jakarta'
) ON CONFLICT (nip) DO UPDATE SET
    nama = EXCLUDED.nama,
    email = EXCLUDED.email,
    password = EXCLUDED.password,
    no_hp = EXCLUDED.no_hp,
    updated_at = EXCLUDED.updated_at,
    is_active = EXCLUDED.is_active,
    status_pegawai = EXCLUDED.status_pegawai,
    alamat = EXCLUDED.alamat
RETURNING id_pegawai;

-- Step 2: Create admin role (if not exists)
INSERT INTO simpeg.m_role (id_role, nama_role) 
VALUES (1, 'Admin') 
ON CONFLICT (id_role) DO NOTHING;

-- Step 3: Assign admin role to the pegawai
DO $$
DECLARE
    admin_id INTEGER;
BEGIN
    -- Get the ID of the admin user
    SELECT id_pegawai INTO admin_id 
    FROM simpeg.t_pegawai 
    WHERE nip = '000001';
    
    -- Assign role to admin user
    INSERT INTO simpeg.t_user_role (id_pegawai, id_role) 
    VALUES (admin_id, 1) 
    ON CONFLICT (id_pegawai, id_role) DO NOTHING;
    
    RAISE NOTICE 'Admin user created/updated with ID: %', admin_id;
END $$;

-- Verification query
SELECT 
    p.id_pegawai,
    p.nip,
    p.nama,
    p.email,
    p.is_active,
    r.nama_role
FROM simpeg.t_pegawai p
INNER JOIN simpeg.t_user_role ur ON p.id_pegawai = ur.id_pegawai
INNER JOIN simpeg.m_role r ON ur.id_role = r.id_role
WHERE p.nip = '000001';
