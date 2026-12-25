'use client'

import React, { useEffect, useRef } from 'react'
import { useState } from 'react';
import { DefaultChatTransport } from 'ai'
import { useChat } from '@ai-sdk/react'
import { Button } from "@/components/Button"

type Props = {};

const ChatContainer = (props: Props) => {
    const { messages, sendMessage, status } = useChat({
        transport: new DefaultChatTransport({
            api: '/api/chat',
        }),
    });
    const [input, setInput] = useState('');

    const endRef = useRef<HTMLDivElement>(null)
    useEffect(()=>{
        if (endRef.current){
            endRef.current.scrollIntoView({behavior:'smooth'})
        }
    })

    return (
        <div className='h-full w-full flex flex-col'>

            {/* messgae模块 */}
            <div className='flex-1 flex-col h-full overflow-auto'>
                {messages.map(message => (

                    <div key={message.id} className={`p-2 flex flex-row ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {/* {message.role === 'user' ? 'User: ' : 'AI: '} */}
                        {/* {message.parts.map((part, index) =>
                            part.type === 'text' ? <span key={index}>{part.text}</span> : null,
                        )} */}

                        <p
                            className={`text-sm inline-block p-2 rounded-lg max-w-[80%] ${message.role === 'user'
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'bg-white text-gray-900'
                                }`}>
                            {message.parts
                                ?.filter(part => part.type === 'text')
                                .map(part => part.text)
                                .join('')}
                        </p>
                        <div ref={endRef}></div>
                    </div>

                ))}
        </div>
            {/* input模块 */ } 
    <form
        className='flex flex-row gap-2 p-2 h-20 '
        onSubmit={e => {
            e.preventDefault();
            if (input.trim()) {
                sendMessage({ text: input });
                setInput('');
            }
        }}
    >
        <input className='flex-1 rounded-lg bg-white'
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={status !== 'ready'}
            placeholder="Say something..."
        />
        <Button type="submit" disabled={status !== 'ready'}>
            Submit
        </Button>
    </form>
        </div >
    );
}

export default ChatContainer