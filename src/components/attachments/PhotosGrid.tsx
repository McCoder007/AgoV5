'use client';

interface PhotosGridProps {
    photos: string[];
    onRemove: (index: number) => void;
    onAdd: () => void;
    onPreview?: (photo: string, index: number) => void;
    maxPhotos?: number;
    showLabel?: boolean;
}

export function PhotosGrid({ 
    photos, 
    onRemove, 
    onAdd, 
    onPreview, 
    maxPhotos = 6,
    showLabel = true 
}: PhotosGridProps) {
    return (
        <div style={{ marginBottom: '20px' }}>
            {showLabel && (
                <label
                    className="block text-[rgba(0,0,0,0.5)] dark:text-[rgba(255,255,255,0.6)]"
                    style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginBottom: '8px'
                    }}
                >
                    Photos
                </label>
            )}

            {/* Photo Grid */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '8px'
                }}
            >
                {/* Existing Photos */}
                {photos.map((photo, index) => (
                    <div
                        key={index}
                        onClick={() => onPreview?.(photo, index)}
                        className="relative bg-[rgba(255,255,255,0.1)] dark:bg-[rgba(255,255,255,0.1)] cursor-pointer"
                        style={{
                            aspectRatio: '1 / 1',
                            borderRadius: '8px',
                            overflow: 'hidden'
                        }}
                    >
                        <img
                            src={photo}
                            alt={`Photo ${index + 1}`}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                            }}
                        />
                        {/* Remove Button Overlay - 44x44px touch target */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemove(index);
                            }}
                            className="absolute flex items-center justify-center hover:opacity-80 transition-opacity"
                            style={{
                                top: '0',
                                right: '0',
                                width: '44px',
                                height: '44px',
                                borderRadius: '0 8px 0 8px',
                                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                padding: '10px'
                            }}
                            aria-label="Remove photo"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                ))}

                {/* Add Photo Button - only show if under limit */}
                {photos.length < maxPhotos && (
                    <button
                        onClick={onAdd}
                        className="flex items-center justify-center transition-opacity hover:opacity-80 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.05)] border-2 border-dashed border-[rgba(0,0,0,0.15)] dark:border-[rgba(255,255,255,0.2)]"
                        style={{
                            aspectRatio: '1 / 1',
                            borderRadius: '8px'
                        }}
                    >
                        {/* Plus Icon */}
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="stroke-[rgba(0,0,0,0.4)] dark:stroke-[rgba(255,255,255,0.5)]"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}
