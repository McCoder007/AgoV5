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
                        className="relative cursor-pointer bg-[#1c1c1e] dark:bg-[#1c1c1e] rounded-lg overflow-hidden"
                        style={{
                            aspectRatio: '1 / 1'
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
                        {/* Remove Button Overlay */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemove(index);
                            }}
                            className="absolute flex items-center justify-center hover:opacity-80 transition-opacity"
                            style={{
                                top: '4px',
                                right: '4px',
                                width: '24px',
                                height: '24px',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                backdropFilter: 'blur(10px)',
                                WebkitBackdropFilter: 'blur(10px)',
                                padding: '4px'
                            }}
                            aria-label="Remove photo"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#fff"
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
                        type="button"
                        onClick={onAdd}
                        className="flex items-center justify-center transition-opacity hover:opacity-80 bg-[#f2f2f7] dark:bg-[#1c1c1e] rounded-lg border-2 border-dashed text-[#007aff]"
                        style={{
                            aspectRatio: '1 / 1',
                            borderColor: 'rgba(142, 142, 147, 0.3)',
                            fontSize: '28px'
                        }}
                    >
                        +
                    </button>
                )}
            </div>
        </div>
    );
}
