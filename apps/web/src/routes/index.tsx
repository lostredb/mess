import { SideBar } from "@/components/sidebar";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	async beforeLoad({ context }) {
		if (!context.session) {
			throw redirect({
				from: "/",
				to: "./auth/sign-in",
			});
		}
	},

	component: HomeComponent,

	async loader({ context }) {
		return {
			chats: await context.orpc.chats.get.call(),
		};
	},
});

function HomeComponent() {
	return (
		<div className="flex flex-1 bg-[#2B2B2B]">
			<SideBar active="" />
			<div className="flex flex-1 justify-center items-center">
				<p className="text-[#A8A8A8] text-xl font-bold">
					Откройте чат нажав на него в панели слева
				</p>
			</div>
		</div>
	);
}
