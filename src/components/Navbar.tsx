"use client"
import React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { User } from 'next-auth'
import { Button } from './ui/button'


const Navbar = () => {

    const { data: session } = useSession()
    const user: User = session?.user as User;

    return (
        <nav className='bg-gray-900 text-white shadow-lg'>
            <div className='container mx-auto px-4 py-4 flex justify-between items-center'>
                <Link href="/" className='text-2xl font-bold hover:text-gray-300 transition'>
                    True Feedback
                </Link>
                <div className='flex items-center gap-4'>
                    {
                        session ? (
                            <>
                                <span className='text-sm md:text-base'>Welcome, <span className='font-semibold'>{user?.username || user?.email}</span></span>
                                <Button
                                    className='bg-white text-gray-900 hover:bg-gray-200 font-semibold'
                                    onClick={() => signOut({ callbackUrl: '/sign-in', redirect: true })}
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Link href="/sign-in">
                                <Button className='bg-white text-gray-900 hover:bg-gray-200 font-semibold'>
                                    Login
                                </Button>
                            </Link>
                        )
                    }
                </div>
            </div>
        </nav>
    )
}

export default Navbar