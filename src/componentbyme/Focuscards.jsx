"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../src/lib/superbaseClient";
import ZoomImage from "../componentbyme/Zoomimg";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";


export function FocusCardsDemo() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const fetchUserImages = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Only fetch images from the current user's folder
      const { data: files, error: filesError } = await supabase.storage
        .from("firstproject")
        .list(user.id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });

      if (filesError) {
        console.error("Error fetching user images:", filesError);
        setCards([]);
        return;
      }

      console.log("Found user files:", files);

      const userImages = files
        .filter(file => file.name && !file.name.includes('.emptyFolderPlaceholder'))
        .map(file => {
          const fullPath = `${user.id}/${file.name}`;
          const { data: publicUrlData } = supabase.storage
            .from("firstproject")
            .getPublicUrl(fullPath);

          console.log("Generated URL:", publicUrlData.publicUrl);

          return {
            id: fullPath,
            title: file.name.replace(/^\d+-/, '').split(".")[0], // Remove timestamp prefix
            src: publicUrlData.publicUrl,
            storagePath: fullPath,
          };
        });

      console.log("User images:", userImages);
      setCards(userImages);
    } catch (error) {
      console.error("Error in fetchUserImages:", error);
      setCards([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded) {
      fetchUserImages();
    }
  }, [isLoaded, user]);

  const handleImageDeleted = async (deletedPath) => {
    // Remove from local state immediately for instant UI update
    setCards((prev) => prev.filter((c) => c.storagePath !== deletedPath));
    
    // Optionally refetch to ensure consistency
    // await fetchUserImages();
  };

  // Show loading state
  if (!isLoaded || loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto md:px-8 w-full">
        <div className="rounded-lg h-60 md:h-96 bg-gray-200 dark:bg-neutral-800 animate-pulse"></div>
        <div className="rounded-lg h-60 md:h-96 bg-gray-200 dark:bg-neutral-800 animate-pulse"></div>
        <div className="rounded-lg h-60 md:h-96 bg-gray-200 dark:bg-neutral-800 animate-pulse"></div>
      </div>
    );
  }

  // Show sign-in message if not authenticated
  if (!user) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto md:px-8 w-full">
        <div className="col-span-full text-center py-20">
          <h3 className="text-xl font-medium text-gray-600 dark:text-gray-400">
            Please sign in to view your images
          </h3>
        </div>
      </div>
    );
  }

  // Same grid, same sizes as your original FocusCards
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto md:px-8 w-full">
      {cards.length === 0 ? (
        <div className="col-span-full text-center py-20">
          <h3 className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-4">
            No images uploaded yet
          </h3>
          <p className="text-gray-500 dark:text-gray-500">
            Upload your first image to get started!
          </p>
        </div>
      ) : (
        cards.map((card) => (
        <div
          key={card.id}
          className="rounded-lg relative bg-gray-100 dark:bg-neutral-900 overflow-hidden"
        >
         <ZoomImage
  src={card.src}
  alt={card.title}
  layoutKey={card.id}
  thumbClass="w-full h-60 md:h-96"
  storagePath={card.storagePath} 
  onDeleted={handleImageDeleted}
/>


          
          <div className="pointer-events-none absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end py-8 px-4">
            <div className="text-xl md:text-2xl font-medium bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-200">
              {card.title}
            </div>
          </div>
          
        </div>
        
        ))
      )}
      <div
        onClick={() => router.push("/for-you/index")}
        className="rounded-lg relative h-60 md:h-96 bg-gray-100 dark:bg-neutral-900 border-2 border-dashed border-gray-400 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 dark:hover:bg-neutral-800 transition-all duration-300"
      >
        <span className="text-6xl font-bold text-gray-500">+</span>
        <span className="mt-3 text-gray-500 text-lg font-medium">
          Add Image
        </span>
      </div>
    </div>
  );
}
// src/componentbyme/Focuscards.jsx
