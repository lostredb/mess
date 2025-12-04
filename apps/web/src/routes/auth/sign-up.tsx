import Loader from "@/components/loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { useForm } from "@tanstack/react-form";
import { Link, useRouteContext } from "@tanstack/react-router";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z, { any } from "zod/v4";

export const Route = createFileRoute("/auth/sign-up")({
	component: SignUpPage,
});

function SignUpPage() {
	const { orpc } = useRouteContext({ strict: false });

	const navigate = useNavigate({
		from: "/",
	});
	const { isPending } = authClient.useSession();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
			name: "",
			userImg: null as File | null,
		},
		onSubmit: async ({ value }) => {
			let imageId: string | undefined = "i (3).webp";

			if (value.userImg) {
				const formData = new FormData();
				formData.append("file", value.userImg);
				formData.append("isImage", "true");

				const response = await fetch(
					`${import.meta.env.VITE_SERVER_URL}/file`,
					{
						method: "POST",
						body: formData,
					},
				);

				if (!response.ok) {
					toast.error(`HTTP error! status: ${response.statusText}`);
					return;
				}

				const result = await response.json();
				imageId = result.id;
			}

			await authClient.signUp.email(
				{
					email: value.email,
					password: value.password,
					name: value.name,
					image: imageId,
				},
				{
					onSuccess: () => {
						navigate({
							to: "/",
						});
						toast.success("Sign up successful");
					},
					onError: (error) => {
						toast.error(error.error.message);
					},
				},
			);
		},
		validators: {
			onSubmit: z.object({
				name: z.string().min(1, "Имя должно состоять минимум из 1-го символа"),
				email: z.email("Неверно введен адрес элеектронной почты"),
				password: z
					.string()
					.min(8, "Пароль должен состоять минимально из 8-ми символов"),
				userImg: z.file().or(z.null()),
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
						<h1 className="text-[#A8A8A8] font-bold text-2xl">РЕГИСТРАЦИЯ</h1>
					</div>
					<div className="flex flex-col gap-3">
						<Field
							name="name"
							children={(f) => (
								<div className="flex flex-col gap-2 text-[12px]">
									<Label htmlFor={f.name} className="font-medium">
										ИМЯ
									</Label>
									<input
										type="text"
										placeholder="Введите имя"
										value={f.state.value}
										onChange={(e) => f.handleChange(e.target.value)}
										onBlur={f.handleBlur}
										className="w-full p-2 text-[12px] rounded-[8px] bg-[#2F2F2F]"
									/>
									{f.state.meta.errors.map((err) => (
										<p className="text-red-500">{err?.message}</p>
									))}
								</div>
							)}
						/>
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
										className="w-full p-2 text-[12px] rounded-[8px] bg-[#2F2F2F]"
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
										className="w-full p-2 text-[12px] rounded-[8px] bg-[#2F2F2F]"
									/>
									{f.state.meta.errors.map((err) => (
										<p className="text-red-500">{err?.message}</p>
									))}
								</div>
							)}
						/>
						<Field
							name="userImg"
							children={(f) => (
								<div className="flex flex-col gap-2 text-[12px]">
									<Label htmlFor={f.name} className="font-medium">
										АВАТАРКА
									</Label>
									<input
										type="file"
										accept="image/"
										onChange={(e) => {
											const file = e.target.files?.[0] ?? null;
											f.handleChange(file);
										}}
										onBlur={f.handleBlur}
										className="w-full p-2 text-[12px] rounded-[8px] bg-[#2F2F2F]"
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
						Зарегистрироваться
					</button>
					<div className="flex flex-col items-center gap-1">
						<p>Есть аккаунт?</p>
						<Link className="text-blue-500" to="/auth/sign-in">
							Войти
						</Link>
					</div>
				</div>
			</form>
		</div>
	);
}
