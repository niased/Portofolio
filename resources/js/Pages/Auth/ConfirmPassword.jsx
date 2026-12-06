import React from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';
import Input from '@/components/gabungan/inputs/Input';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Confirm Password" />

            <CustomCard
                variant="auto"
                color="auto"
                radius={16}
                padding="p-6"
                className="w-full max-w-md mx-auto"
            >
                <div className="space-y-1.5 mb-4">
                    <Typography variant="h4" as="h2" className="text-xl font-semibold">
                        Konfirmasi Password
                    </Typography>
                    <Typography variant="muted" as="p" className="text-sm leading-relaxed">
                        Ini adalah area aman aplikasi. Harap konfirmasikan kata sandi Anda sebelum melanjutkan.
                    </Typography>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <Input
                        id="password"
                        label="Password"
                        type="password"
                        name="password"
                        value={data.password}
                        error={errors.password}
                        autoFocus
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <div className="flex justify-end pt-2">
                        <Button
                            type="submit"
                            variant="filled"
                            color="auto"
                            loading={processing}
                            disabled={processing}
                        >
                            Confirm
                        </Button>
                    </div>
                </form>
            </CustomCard>
        </GuestLayout>
    );
}
