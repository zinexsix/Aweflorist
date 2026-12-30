<?php

namespace App\Support;

/**
 * Pilihan "warna wrapping" di formulir buket custom.
 * Dipakai bersama oleh halaman formulir dan validasi supaya isinya selalu sama.
 */
class WrappingColors
{
    /**
     * @return list<string>
     */
    public static function all(): array
    {
        return ['Pink', 'Blue', 'Green', 'Purple', 'White', 'Yellow', 'Brown', 'Black', 'Maroon'];
    }
}
