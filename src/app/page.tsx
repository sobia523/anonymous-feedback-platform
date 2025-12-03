"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import messages from "@/messages.json"
import { Mail } from "lucide-react"

const Home = () => {
  // keep a stable autoplay instance
  const autoplay = React.useRef(Autoplay({ delay: 2500, stopOnInteraction: true }))

  return (
    <main className="flex-grow flex flex-col items-center justify-center px-4 md:px-24 py-12 bg-gray-900 text-white min-h-[calc(100vh-64px)]">
      <section className="text-center mb-12 md:mb-16 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
          Dive into the world of <span className="text-blue-500">Anonymous Conversations</span>
        </h1>
        <p className="mt-4 text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
          Explore Mystery Message - Where your identity remains a secret. Send and receive honest feedback without revealing who you are.
        </p>
      </section>

      <div className="w-full max-w-5xl mx-auto">
        <Carousel
          plugins={[autoplay.current]}
          className="w-full"
          opts={{
            align: "start",
            loop: true,
          }}
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {messages.map((message, index) => (
              <CarouselItem key={index} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                <div className="p-1 h-full">
                  <Card className="h-full border-gray-700 bg-gray-800 text-white shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
                    <CardHeader>
                      <CardTitle className="text-lg font-bold flex items-center gap-2 text-blue-400">
                        <Mail className="w-5 h-5" />
                        {message.title || "Message"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-start justify-center p-6 pt-0">
                      <p className="text-base text-gray-300 leading-relaxed">
                        {message.content || "No content"}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700 hover:text-blue-400" />
            <CarouselNext className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700 hover:text-blue-400" />
          </div>
        </Carousel>
      </div>

      <footer className="mt-16 text-gray-500 text-sm">
        © 2023 Mystery Message. All rights reserved.
      </footer>
    </main>
  )
}

export default Home
