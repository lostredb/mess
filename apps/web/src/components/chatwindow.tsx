import { useQuery } from '@tanstack/react-query';
import { useNavigate, useRouteContext } from '@tanstack/react-router';
import {useEffect, useRef, useState, type RefObject} from 'react'
import Image from './ui/image';
import { useForm } from '@tanstack/react-form';
import { IoDocument, IoSend } from 'react-icons/io5'
import { queryClient } from '@/utils/orpc';
import { Dock, Link } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { z } from 'zod/v4';
import { FileInput } from './ui/image-input';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from './ui/context-menu';

export function ChatWindow({id}: {id: string}) {
    const { session, orpc } = useRouteContext({strict:false})

    const nav = useNavigate({
        from: '/'
    })

    if (!session) {
        nav({to: '/'})
    }
    
    const wsRef = useRef<WebSocket | null>(null)

    type File = {
        id: string;
            createdAt: Date;
            serial: number;
            deletedAt: Date | null;
            fileName: string;
            fileSize: number;
            contentType: string;
    }

    type Files = {
        id: string;
        messageId: string;
        fileId: string;
        order: number;
        file: File
    }

    type Message = {
        message: string;
        id: string;
        createdAt: Date;
        serial: number;
        userId: string;
        deletedAt: Date | null;
        chatId: string; 
        files?: Files[]  
    }

    const {data: interlocutor} = useQuery({
        ...orpc!.chats.getChat.queryOptions({
            input: {
                key: id
            }
        })
    })

    const [messages, setMessages] = useState<Message[]>([])

    useEffect(() => {
        const host = 'localhost:3000'

        if (session) {
            const ws = new WebSocket(`ws://${host}/ws/${id}`)

            wsRef.current = ws

            ws.onopen = () => {
                console.log('ws opened')

                ws.send(JSON.stringify({
                    type: 'get_messages'
                }))
            }

            ws.onmessage = (event) => {
                const data = JSON.parse(event.data)
                console.log('DATA:', data)
                switch (data.type) {
                    case 'messages_history':
                        setMessages(data.messages.map((m: any) => ({
                            ...m,
                            createdAt: new Date(m.createdAt)
                        })))
                        break
    
                    case 'new_message':
                        const rawMessage = data.message

                        const processedMessage = {
                            ...rawMessage,
                            createdAt: new Date(rawMessage.createdAt)
                        };
                        
                        console.log('Обработанное сообщение:', processedMessage);
                        
                        setMessages(prev => [...prev, processedMessage]);
                        break;
    
                    case 'updated_message':
                        setMessages(prev =>
                            prev.map(m =>
                                m.id === data.messageId
                                    ? { ...m, message: "(edited)" }
                                    : m
                            )
                        )
                        break
    
                    case 'deleted_message':
                        setMessages(prev =>
                            prev.filter(m => m.id !== data.message.id)
                        )
                        break
                }
            }
            return () => ws.close()
        }
    }, [id, session])

    const deleteMessage = (id: string) => {
        wsRef.current?.send(JSON.stringify({
            type: 'delete_message',
            id: id,
            content: ''
        }))
    }

    return (
        <div className='flex flex-col h-full w-full max-h-screen'>
            <div className='shrink-0 w-full flex justify-between p-4 bg-linear-to-r from-[#595959]/60 to-[#414F61]/40'>
                <div className='flex gap-4 items-center'>
                    <Image 
                        src={interlocutor?.image ? interlocutor?.image : ''}
                        alt=''
                        className='size-12 rounded-full overflow-hidden'
                    />
                    <div className="flex flex-col text-[16px]">
                        <p className={`font-semibold text-[#A8A8A8]`}>{interlocutor?.name}</p>
                        <p className={`font-semibold text-[#A8A8A8]/60`}>{interlocutor?.email}</p>
                    </div>
                </div>
            </div>
            
            <div className='flex-1 min-h-0 overflow-hidden'>
                <div className='h-full p-6 overflow-y-auto'>
                    <div className='flex flex-col gap-3'>
                        {messages.map((m) => (
                            <div 
                                key={m.id} 
                                className={`flex w-full ${m.userId === session!.user.id ? 'justify-end' : 'justify-start'}`}
                            >
                                <ContextMenu>
                                    <ContextMenuTrigger>
                                        <div className={`p-2 max-w-[240px] min-w-[40px] flex flex-col rounded-xl ${m.userId === session!.user.id ? 'bg-[#006FFF]' : 'bg-[#505050]'}`}>
                                            <div className='grid grid-cols-4 gap-2'>
                                                    {m.files?.map((f) => {
                                                        if (f.file.contentType.startsWith('image/')) {
                                                            return (
                                                                <Image 
                                                                src={f.fileId}
                                                                alt=''
                                                                className='size-12'
                                                                />
                                                            )
                                                        }
                                                        return (
                                                            <div className='flex flex-col gap-1 items-center'>
                                                                <IoDocument className='object-cover w-full h-full'/>
                                                                <p className='text-[8px] text-center'>{f.file.fileName.length > 12 ? f.file.fileName.slice(0, 12) + '...' : f.file.fileName}</p>
                                                            </div>
                                                        )
                                                    })}
                                            </div>
                                            <p className='whitespace-pre-line break-words'>{m.message}</p>
                                            <p className='text-[8px] w-full text-end'>{m.createdAt.toTimeString().slice(0, 5)}</p>
                                        </div>
                                    </ContextMenuTrigger>
                                        <ContextMenuContent className='bg-black'>
                                            <ContextMenuItem disabled={m.userId !== session!.user.id} className='bg-red-500 text-white' onClick={() => deleteMessage(m.id)}>
                                                Удалить
                                            </ContextMenuItem>
                                        </ContextMenuContent>
                                </ContextMenu>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            <SendMessage ws={wsRef}/>
        </div>
    )
}

function SendMessage({ ws }: {ws: RefObject<WebSocket | null>}) {
    const [fileIds, setFileIds] = useState<string[]>([])
    const [loading, setLoading] = useState<boolean>(false)

    const sendMessage = async (message: string) => {
        console.log(fileIds)
        if (!ws.current) return console.error('ws not connected')
        ws.current.send(JSON.stringify({
            type: 'send_message',
            id: '',
            content: message,
            filesIds: fileIds
        }))
        setFileIds([])
        await queryClient.invalidateQueries({queryKey: ['chats']})
        form.reset()
    }

    const form = useForm({
        defaultValues: {
            message: '',
        },
        onSubmit: ({value}) => {
            sendMessage(value.message)
        },
        validators: {
            onSubmit: z.object({
                message: z.string().min(1, 'Сообщение должно состоять минимум из 1-го символа')
            })
        }
    })
    
    const Field = form.Field

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            form.handleSubmit()
        } else if (e.key === 'Enter' && e.shiftKey) {
        
        }
    }

    return (
        <form
        onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
        }}
        className="w-full flex gap-4 items-center h-fit p-3"
        >
            <div className='w-full max-w relative'>
                <Field 
                name="message"
                children={(f) => (
                    <textarea
                    key={f.name}
                    placeholder="Введите текст"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    onBlur={f.handleBlur} 
                    onKeyDown={handleKeyDown}
                    className="bg-[#383838] py-3 px-5 rounded-sm font-semibold outline-0 w-full resize-none"
                    />
                )}
                />
                <Dialog>
                    <DialogTrigger>
                        <Link className='absolute right-5 top-3 translate-y-1/2 text-blue cursor-pointer'/>
                    </DialogTrigger>
                    <DialogContent className="[&>button]:hidden">
                        <DialogHeader>
                            <DialogTitle>
                                Добавление файлов
                            </DialogTitle>
                        </DialogHeader>
                        <FileInput 
                        fileIds={fileIds}
                        setFileIds={setFileIds}
                        setIsLoading={setLoading}
                        multiple
                        className='text-black'
                        />
                    </DialogContent>
                </Dialog>
            </div>
            <button disabled={loading} type="submit" className="p-3 rounded-full bg-[#006EFF] flex items-center justify-center h-fit cursor-pointer">
                <IoSend className="size-4 text-white"/>
            </button>
        </form>
    )
}