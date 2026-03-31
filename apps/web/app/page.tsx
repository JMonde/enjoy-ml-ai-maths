'use client'

import Link from 'next/link'
import { ArrowRight, Brain, TrendingUp, Network, CircleDot, Loader2 } from 'lucide-react'
import { useState } from 'react'

const concepts = [
  {
    id: 'gradient-descent',
    title: 'Gradient Descent',
    description: 'Watch optimization in action on 3D loss surfaces',
    icon: TrendingUp,
    color: 'from-blue-500 to-purple-500',
  },
  {
    id: 'linear-regression',
    title: 'Linear Regression',
    description: 'Fit lines interactively with real-time updates',
    icon: Brain,
    color: 'from-green-500 to-teal-500',
  },
  {
    id: 'neural-network',
    title: 'Neural Networks',
    description: 'Visualize forward pass and backpropagation',
    icon: Network,
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'k-means',
    title: 'K-Means Clustering',
    description: 'See centroids converge to cluster centers',
    icon: CircleDot,
    color: 'from-pink-500 to-rose-500',
  },
]

function ConceptCard({ concept }: { concept: typeof concepts[0] }) {
  const [isLoading, setIsLoading] = useState(false)

  const handleClick = () => {
    setIsLoading(true)
  }

  return (
    <Link
      href={`/concepts/${concept.id}`}
      onClick={handleClick}
      className="group p-6 rounded-xl border bg-card hover:bg-accent/50 transition-all hover:shadow-lg relative overflow-hidden"
    >
      {isLoading && (
        <div className="absolute inset-0 bg-card/80 backdrop-blur-sm flex items-center justify-center z-10">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      )}
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${concept.color} flex items-center justify-center mb-4`}>
        <concept.icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
        {concept.title}
      </h3>
      <p className="text-muted-foreground text-sm">
        {concept.description}
      </p>
    </Link>
  )
}

export default function Home() {
  const [isGettingStartedLoading, setIsGettingStartedLoading] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          Interactive ML Visualization
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          See, manipulate, and understand machine learning systems dynamically.
          Train models live, visualize internal workings, and manipulate hyperparameters in real-time.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/concepts/gradient-descent"
            onClick={() => setIsGettingStartedLoading(true)}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 relative overflow-hidden min-w-[140px] justify-center"
          >
            {isGettingStartedLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Get Started
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Link>
        </div>
      </header>

      {/* Concepts Grid */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Explore ML Concepts</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {concepts.map((concept) => (
            <ConceptCard key={concept.id} concept={concept} />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Why Enjoy ML?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">100% In-Browser</h3>
            <p className="text-muted-foreground">
              No backend required. All ML runs locally using TensorFlow.js for instant feedback.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Real-Time Animation</h3>
            <p className="text-muted-foreground">
              Watch algorithms train step-by-step with smooth animations and full control.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CircleDot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Guest-First</h3>
            <p className="text-muted-foreground">
              No authentication required. Start learning immediately, save locally.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>Built with Next.js, TensorFlow.js, Three.js, and D3.js</p>
          <p className="mt-2 text-sm">Deployed on Vercel</p>
        </div>
      </footer>
    </div>
  )
}
