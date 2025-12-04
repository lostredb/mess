import { ChatWindow } from '@/components/chatwindow'
import { SideBar } from '@/components/sidebar'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/chats/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return (
    <div className="flex flex-1 bg-[#2B2B2B]">
      <SideBar active={id}/>
      <ChatWindow id={id}/>
    </div>
  )
}