import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
const NotFound = () => {
    useEffect(() => {
        document.title = '404 - Not Found'
    }, [])
    return (
        <div className="min-h-screen bg-black flex items-center justify-center px-6">
            <div className="max-w-md w-full text-center space-y-6">

                <div className="flex justify-center">
                    <img
                        src="/image/avatar1.png"
                        alt="Rachel"
                        className="w-[250px] h-[250px] object-cover 
                        drop-shadow-[0_0_0.75px_rgba(255,255,255,0.9)]
                        drop-shadow-[0_0_2px_rgba(255,255,255,0.6)]
                        drop-shadow-[0_0_8px_rgba(255,255,255,0.35)]"
                    />
                </div>

                <div className="space-y-3">
                    <h1 className="text-2xl font-semibold text-white">404</h1>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                        Hi, I’m Rachel, the developer of this website. The page you are looking for could not be found.
                        It may have been moved, renamed, or no longer exists. Sorry for the inconvenience.
                    </p>
                </div>

                <div>
                    <Link
                        to="/home"
                        className="inline-flex items-center justify-center rounded-md border border-neutral-700 px-5 py-2 text-sm text-white hover:bg-white hover:text-black transition duration-300"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default NotFound