import React from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import Input from '@/components/gabungan/inputs/Input';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Reset Password" />

            <CustomCard
                variant="auto"
                color="auto"
                radius={16}
                padding="p-6"
                className="w-full max-w-md mx-auto"
            >
                <div className="mb-4">
                    <Typography variant="h4" as="h2" className="text-xl font-semibold">
                        Reset Password
                    </Typography>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <Input
                        id="email"
                        label="Email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <Input
                        id="password"
                        label="Password Baru"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        error={errors.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <Input
                        id="password_confirmation"
                        label="Konfirmasi Password Baru"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        error={errors.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                    />

                    <div className="flex justify-end pt-2">
                        <Button
                            type="submit"
                            variant="filled"
                            color="auto"
                            loading={processing}
                            disabled={processing}
                        >
                            Reset Password
                        </Button>
                    </div>
                </form>
            </CustomCard>
        </GuestLayout>
    );
}
