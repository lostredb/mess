import { useMutation, useQuery } from "@tanstack/react-query"
import { Link, useNavigate, useRouteContext } from "@tanstack/react-router"
import Image from "@/components/ui/image"
import { LucideSettings } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"
import { useState } from "react"
import { queryClient } from "@/utils/orpc"


export function SideBar({active}: {active: string}) {
    const { session, orpc } = useRouteContext({strict:false})
    const [input, setInput] = useState('')

    const navigate = useNavigate({
        from: '/'
    })

    const {data: chats} = useQuery({
        ...orpc!.chats.get.queryOptions({queryKey: ['chats']}),
        enabled: !!orpc && !!session
    })

    const {data: users} = useQuery({
        ...orpc!.user.session.find.queryOptions({
            input: {key: input}
        }),
        enabled: !!orpc && input.length > 0
    })

    const createChatMutation = useMutation({
        ...orpc!.chats.create.mutationOptions({onSuccess: async () => await queryClient.invalidateQueries({queryKey: ['chats']})}),
    })

    return (
        <div className="flex flex-col gap-6 p-6 bg-[#252525] h-screen">
            <div className="flex flex-col gap-3">
                <Link to="/">
                    <h1 className="text-[40px] w-full text-nowrap text-center font-black text-transparent bg-clip-text bg-linear-to-r from-[#D9D9D9] to-[#737373]">RUGRAM</h1>
                </Link>
                <div className="flex gap-3 bg-[#383838] p-2 rounded-[16px] justify-between items-center w-full min-w-fit">
                    <div className="flex gap-3 items-center">
                        <Image 
                        src={session!.user!.image || 'i (3).webp'} 
                        alt=""
                        className="size-9 rounded-full overflow-hidden"
                        />
                        <div className="flex flex-col">
                            <p className="text-[#A8A8A8] text-[12px] font-semibold">{session!.user.name}</p>
                            <p className="text-[12px] text-[#717171]">{session!.user.email}</p>
                        </div>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger className="outline-0 cursor-pointer">
                            <LucideSettings size={16}/>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-[#2B2B2B]">
                            <DropdownMenuItem onClick={() => navigate({to: '/auth/sign-in'})} className="text-white">Сменить аккаунт</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => navigate({to: '/auth/sign-out'})} className="bg-red-500 text-white">Выйти</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            <div className="flex flex-col gap-3">
                <p className="ml-1 font-bold text-white/60 text-sm">Поиск</p>
                <input 
                type="text" 
                placeholder="Поиск" 
                className="bg-[#383838] leading-0.5 placeholder:text-[12px] p-2 rounded-[8px]" 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                />
                {users?.map((u) => (
                    <div key={u.id} className="flex gap-3 bg-[#383838] p-2 rounded-[16px] cursor-pointer" onClick={() => createChatMutation.mutate({interlocutorId: u.id})}>
                        <Image 
                        src={u.image ? u.image : ''}
                        alt=""
                        className="size-9 rounded-full overflow-hidden"
                        />
                        <div className="flex flex-col">
                            <p className="text-[#A8A8A8] text-[12px] font-semibold">{u.name}</p>
                            <p className="text-[12px] text-[#717171]">{u.email}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex flex-col gap-2">
                <p className="ml-1 font-bold text-white/60 text-sm">Чаты</p>
                {chats?.map((c) => (
                    <div key={c.id} onClick={() => navigate({to: '/chats/$id', params: { id: c.id }})} className={`flex gap-3 p-2 rounded-[16px] cursor-pointer ${active === c.id ? 'bg-[#006EFF]' : 'bg-[#383838]'}`}>
                        <Image 
                        src={(c.interlocutor.id === session!.user.id ? c.user.image : c.interlocutor.image) as string}
                        alt=""
                        className="size-9 rounded-full overflow-hidden"
                        />
                        <div className="flex flex-col text-[12px]">
                            <p className={`font-semibold ${active === c.id ? 'text-white' : 'text-[#A8A8A8]'}`}>{c.interlocutor.id === session!.user.id ? c.user.name : c.interlocutor.name}</p>
                            <p className={`${active === c.id ? 'text-white/80' : 'text-[#717171]'}`}>{c.messages[0]?.message ? c.messages[0].message.length > 20 ? c.messages[0].message.slice(0, 20) + '...' : c.messages[0].message : 'Пока нет сообщений'}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}