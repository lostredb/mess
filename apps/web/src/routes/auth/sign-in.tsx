import Loader from "@/components/loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod/v4";

export const Route = createFileRoute("/auth/sign-in")({
	component: SignInPage,
});

function SignInPage() {
	const navigate = useNavigate({
		from: "/",
	});
	const { isPending } = authClient.useSession();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await authClient.signIn.email(
				{
					email: value.email,
					password: value.password,
				},
				{
					onSuccess: () => {
						navigate({
							to: "/",
						});
						toast.success("Sign in successful");
					},
					onError: (error) => {
						toast.error(error.error.message);
					},
				},
			);
		},
		validators: {
			onSubmit: z.object({
				email: z.email("Invalid email address"),
				password: z.string().min(8, "Password must be at least 8 characters"),
			}),
		},
	});

	if (isPending) {
		return <Loader />;
	}

	const Field = form.Field;

	return (
		<div className="w-full h-screen bg-[#252525] flex justify-center items-center">
			<form
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
				className="flex flex-col gap-8 max-w-xl w-full bg-[#383838] p-6 rounded-2xl"
			>
				<div className="flex flex-col gap-5">
					<div className="flex flex-col items-center gap-1">
						<Link to="/">
							<h1 className="text-[40px] font-black text-transparent bg-clip-text bg-linear-to-r from-[#D9D9D9] to-[#737373]">
								RUGRAM
							</h1>
						</Link>
						<h1 className="text-[#A8A8A8] font-bold text-2xl">ВХОД</h1>
					</div>
					<div className="flex flex-col gap-3">
						<Field
							name="email"
							children={(f) => (
								<div className="flex flex-col gap-2 text-[12px]">
									<Label htmlFor={f.name} className="font-medium">
										ЛОГИН (EMAIL)
									</Label>
									<input
										type="email"
										placeholder="Введите логин"
										value={f.state.value}
										onChange={(e) => f.handleChange(e.target.value)}
										onBlur={f.handleBlur}
										className="w-full p-2 text-[12px] leading-0 rounded-[8px] bg-[#2F2F2F]"
									/>
									{f.state.meta.errors.map((err) => (
										<p className="text-red-500">{err?.message}</p>
									))}
								</div>
							)}
						/>
						<Field
							name="password"
							children={(f) => (
								<div className="flex flex-col gap-2 text-[12px]">
									<Label htmlFor={f.name} className="font-medium">
										ПАРОЛЬ
									</Label>
									<input
										type="password"
										placeholder="Введите пароль"
										value={f.state.value}
										onChange={(e) => f.handleChange(e.target.value)}
										onBlur={f.handleBlur}
										className="w-full p-2 text-[12px] leading-0 rounded-[8px] bg-[#2F2F2F]"
									/>
									{f.state.meta.errors.map((err) => (
										<p className="text-red-500">{err?.message}</p>
									))}
								</div>
							)}
						/>
					</div>
				</div>
				<div className="flex flex-col gap-3">
					<button
						type="submit"
						className="bg-[#006EFF] p-3 rounded-2xl cursor-pointer hover:bg-[#006EFF]/80 transition-colors duration-200"
					>
						Войти
					</button>
					<div className="flex flex-col items-center gap-1">
						<p>Нет аккаунта?</p>
						<Link className="text-blue-500" to="/auth/sign-up">
							Зарегистрироваться
						</Link>
					</div>
				</div>
			</form>
		</div>
	);
}
