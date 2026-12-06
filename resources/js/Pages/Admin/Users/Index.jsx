import React, { useState, useEffect, useMemo } from 'react';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// Komponen Gabungan
import Button from '@/components/gabungan/dasar/Button';
import Badge from '@/components/gabungan/dasar/Badge';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Icon from '@/components/gabungan/dasar/Icon';
import Typography from '@/components/gabungan/dasar/Typography';
import Input from '@/components/gabungan/inputs/Input';
import HybridDropdown from '@/components/gabungan/inputs/HybridDropdown';
import Tabel from '@/components/gabungan/tables/Tabel';
import { FormModal } from '@/components/gabungan/modals/FormModal';
import { ConfirmModal } from '@/components/gabungan/modals/ConfirmModal';
import { showSuccess, showError } from '@/components/gabungan/feedback/Notifikasi';

const ROLE_FILTER_OPTIONS = [
    { value: 'all', label: 'Semua Role' },
    { value: 'admin', label: 'Admin' },
    { value: 'staff', label: 'Staff' },
    { value: 'view', label: 'View' },
];

const ROLE_FORM_OPTIONS = [
    { value: 'admin', label: 'Admin (Akses Penuh)' },
    { value: 'staff', label: 'Staff (Input & Edit)' },
    { value: 'view', label: 'View (Read-Only)' },
];

export default function UserIndex({ users = { data: [] }, filters = {} }) {
    const { flash } = usePage().props;

    // State Filter & Search
    const [search, setSearch] = useState(filters?.search || '');
    const [roleFilter, setRoleFilter] = useState(filters?.role || 'all');
    const [sortOrder, setSortOrder] = useState(filters?.sort || 'asc');

    // State Checkbox Multi-select
    const [selectedIds, setSelectedIds] = useState([]);

    // State Dialog Add/Edit & Confirm Delete
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Inertia Flash Message Trigger
    useEffect(() => {
        if (flash?.success) {
            showSuccess(flash.success, { title: 'Berhasil!' });
        } else if (flash?.error) {
            showError(flash.error, { title: 'Gagal!' });
        }
    }, [flash]);

    // Form Hook (Inertia)
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        password: '',
        role: 'staff',
    });

    // Filter & Reload Data
    const handleFilterChange = (newSearch = search, newRole = roleFilter, newSort = sortOrder) => {
        router.get(
            route('admin.users.index'),
            {
                search: newSearch,
                role: newRole === 'all' ? '' : newRole,
                sort: newSort,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleToggleSort = () => {
        const nextSort = sortOrder === 'asc' ? 'desc' : 'asc';
        setSortOrder(nextSort);
        handleFilterChange(search, roleFilter, nextSort);
    };

    // Selection Handlers
    const userData = useMemo(() => users?.data || [], [users]);

    const handleSelectAll = (checked, selectableRows = userData) => {
        if (checked) {
            setSelectedIds(selectableRows.map((item) => item.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectRow = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
        );
    };

    // Modal Add / Edit Openers
    const openAddModal = () => {
        reset();
        clearErrors();
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const openEditModal = (user) => {
        clearErrors();
        setEditingUser(user);
        setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role || 'view',
        });
        setIsFormOpen(true);
    };

    // Form Submit
    const handleSubmit = (e) => {
        e?.preventDefault?.();
        if (editingUser) {
            put(route('admin.users.update', editingUser.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setIsFormOpen(false);
                    showSuccess('Data pengguna telah berhasil diperbarui.', { title: 'Data Diperbarui' });
                },
            });
        } else {
            post(route('admin.users.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setIsFormOpen(false);
                    reset();
                    showSuccess('Pengguna baru berhasil didaftarkan.', { title: 'User Ditambahkan' });
                },
            });
        }
    };

    // Execute Delete (Via Checkbox)
    const handleExecuteDelete = () => {
        const count = selectedIds.length;
        setIsDeleting(true);
        router.post(
            route('admin.users.bulk-delete'),
            { ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsDeleting(false);
                    setIsDeleteConfirmOpen(false);
                    setSelectedIds([]);
                    showSuccess(`${count} data pengguna telah dihapus.`, { title: 'Berhasil Dihapus' });
                },
                onError: () => {
                    setIsDeleting(false);
                    setIsDeleteConfirmOpen(false);
                    showError('Terjadi kesalahan saat menghapus data.', { title: 'Gagal Menghapus' });
                },
            }
        );
    };

    // Render Badge Role
    const renderRoleBadge = (role) => {
        switch (role) {
            case 'admin':
                return (
                    <Badge
                        variant="filled"
                        color="red"
                        size="xs"
                        leftIcon={<Icon name="Shield" size={12} color="currentColor" />}
                        className="uppercase text-[10px]"
                    >
                        Admin
                    </Badge>
                );
            case 'staff':
                return (
                    <Badge
                        variant="filled"
                        color="blue"
                        size="xs"
                        leftIcon={<Icon name="UserCheck" size={12} color="currentColor" />}
                        className="uppercase text-[10px]"
                    >
                        Staff
                    </Badge>
                );
            default:
                return (
                    <Badge
                        variant="soft"
                        color="slate"
                        size="xs"
                        leftIcon={<Icon name="eye" size={12} color="currentColor" />}
                        className="uppercase text-[10px]"
                    >
                        View
                    </Badge>
                );
        }
    };

    const columns = useMemo(() => [
        {
            key: 'name',
            label: 'Nama User',
            cellClassName: 'font-semibold text-xs',
            render: (user) => user.name,
        },
        {
            key: 'email',
            label: 'Email Perusahaan',
            cellClassName: 'text-xs text-slate-600 dark:text-slate-400',
            render: (user) => user.email,
        },
        {
            key: 'role',
            label: 'Role / Hak Akses',
            render: (user) => renderRoleBadge(user.role),
        },
        {
            key: 'created_at',
            label: 'Dibuat Pada',
            cellClassName: 'text-xs text-slate-500',
            render: (user) =>
                new Date(user.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                }),
        },
    ], []);

    return (
        <AuthenticatedLayout header="Kelola User">
            <Head title="Admin - Kelola User" />

            <div className="space-y-6">
                <div>
                    <Typography variant="h2" as="h1" className="text-2xl font-bold text-slate-900 dark:text-white">
                        Manajemen Pengguna
                    </Typography>
                    <Typography variant="muted" as="p" className="text-sm text-slate-500 dark:text-slate-400">
                        Kelola akun staf, atur ulang role, atau ubah kata sandi.
                    </Typography>
                </div>

                <CustomCard
                    variant="auto"
                    color="auto"
                    radius={16}
                    padding="p-0"
                    className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl shadow-sm overflow-hidden"
                >
                    {/* TOOLBAR */}
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        {/* AREA KIRI: Search, Sort & Role Switch */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <div className="w-full sm:w-56">
                                <Input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSearch(val);
                                        handleFilterChange(val, roleFilter, sortOrder);
                                    }}
                                    placeholder="Cari nama atau email..."
                                    leftSection={<Icon name="search" size={16} color="currentColor" />}
                                    rightSection={
                                        search ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearch('');
                                                    handleFilterChange('', roleFilter, sortOrder);
                                                }}
                                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center"
                                                aria-label="Hapus pencarian"
                                            >
                                                <Icon name="close" size={14} color="currentColor" />
                                            </button>
                                        ) : null
                                    }
                                    size={36}
                                    radius={8}
                                    inputClassName="text-xs"
                                />
                            </div>

                            <Button
                                type="button"
                                variant="outlined"
                                color="auto"
                                size="sm"
                                onClick={handleToggleSort}
                                className="h-9 gap-1.5 text-xs"
                            >
                                <Icon name="SortTwo" size={14} color="currentColor" className="text-blue-500" />
                                <span className="uppercase">{sortOrder}</span>
                            </Button>

                            <div className="w-36">
                                <HybridDropdown
                                    mode="menu"
                                    value={roleFilter}
                                    options={ROLE_FILTER_OPTIONS}
                                    onChange={(val) => {
                                        setRoleFilter(val);
                                        handleFilterChange(search, val, sortOrder);
                                    }}
                                    placeholder="Semua Role"
                                    size={36}
                                    radius={8}
                                    triggerClassName="w-full text-xs"
                                    className="w-full"
                                />
                            </div>
                        </div>

                        {/* AREA KANAN: Hapus Terpilih & Tambah User */}
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end">
                            {selectedIds.length > 0 && (
                                <Button
                                    type="button"
                                    variant="filled"
                                    color="red"
                                    size="sm"
                                    onClick={() => setIsDeleteConfirmOpen(true)}
                                    className="h-9 gap-1.5 text-xs"
                                >
                                    <Icon name="delete" size={14} color="currentColor" />
                                    <span>Hapus ({selectedIds.length})</span>
                                </Button>
                            )}

                            <Button
                                type="button"
                                variant="filled"
                                color="red"
                                size="sm"
                                onClick={openAddModal}
                                className="h-9 text-xs font-medium gap-1.5 shadow-md"
                            >
                                <Icon name="UserPlus" size={14} color="currentColor" />
                                <span>Tambah User</span>
                            </Button>
                        </div>
                    </div>

                    {/* TABEL */}
                    <div className="p-4 pb-1">
                        <Tabel
                            data={userData}
                            columns={columns}
                            selectedIds={selectedIds}
                            onSelectAll={handleSelectAll}
                            onSelectRow={handleSelectRow}
                            onEditRow={openEditModal}
                            getItemId={(item) => item.id}
                            getRowNumber={(idx) => idx + 1}
                            emptyMessage="Tidak ada data pengguna ditemukan."
                            radius={10}
                            isProcessing={processing || isDeleting}
                        />
                    </div>
                </CustomCard>
            </div>

            {/* MODAL ADD / EDIT */}
            <FormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                title={editingUser ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru'}
                description={
                    editingUser
                        ? 'Perbarui profil atau role pengguna.'
                        : 'Buatkan akun baru staf untuk mengelola sistem.'
                }
                onSubmit={handleSubmit}
                submitLabel={editingUser ? 'Simpan Perubahan' : 'Buat User'}
                cancelLabel="Batal"
                isProcessing={processing}
                size={460}
                submitColor="blue"
                showCloseButton
                bodyClassName="space-y-4"
            >
                <Input
                    id="name"
                    label="Nama Lengkap"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    error={errors.name}
                    size={36}
                    radius={8}
                    inputClassName="text-xs"
                    required
                />

                <Input
                    id="email"
                    label="Email Perusahaan"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                    size={36}
                    radius={8}
                    inputClassName="text-xs"
                    required
                />

                <div className="space-y-1.5">
                    <Typography variant="label" as="label" className="block text-xs font-medium">
                        Role / Peran Akses
                    </Typography>
                    <HybridDropdown
                        mode="menu"
                        value={data.role}
                        options={ROLE_FORM_OPTIONS}
                        onChange={(val) => setData('role', val)}
                        placeholder="Pilih Role"
                        size={36}
                        radius={8}
                        className="w-full"
                        triggerClassName="w-full text-xs"
                    />
                    {errors.role && (
                        <Typography variant="small" as="p" color="destructive" className="text-xs">
                            {errors.role}
                        </Typography>
                    )}
                </div>

                <Input
                    id="password"
                    label={editingUser ? 'Password Baru (Opsional)' : 'Password'}
                    type="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder={editingUser ? 'Kosongkan jika tidak diubah' : 'Masukkan password'}
                    error={errors.password}
                    size={36}
                    radius={8}
                    inputClassName="text-xs"
                    required={!editingUser}
                />
            </FormModal>

            {/* CONFIRM MODAL HAPUS */}
            <ConfirmModal
                isOpen={isDeleteConfirmOpen}
                onClose={() => setIsDeleteConfirmOpen(false)}
                onConfirm={handleExecuteDelete}
                preset="danger"
                title="Hapus Pengguna Terpilih"
                description="Tindakan ini memerlukan konfirmasi"
                confirmLabel="Ya, Hapus"
                cancelLabel="Batal"
                isProcessing={isDeleting}
                showCloseButton
                size={420}
            >
                <Typography variant="body" as="p" className="text-xs leading-relaxed">
                    Apakah Anda yakin ingin menghapus <strong>{selectedIds.length}</strong> pengguna yang Anda centang secara permanen?
                </Typography>
            </ConfirmModal>
        </AuthenticatedLayout>
    );
}
