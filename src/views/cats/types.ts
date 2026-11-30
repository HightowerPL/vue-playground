export interface Cat {
    id: string;
    url: string;
    width?: number;
    height?: number;
}

export type CatSource = 'photos' | 'gifs';

/** Width / height, with a square fallback when the API omits the size. */
export const aspectRatio = (cat: Cat) =>
    cat.width && cat.height ? cat.width / cat.height : 1;
