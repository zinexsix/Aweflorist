<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Transfer = 'transfer';
    case Tunai = 'tunai';
    case Qris = 'qris';
    case Lainnya = 'lainnya';

    public function label(): string
    {
        return match ($this) {
            self::Transfer => 'Transfer Bank',
            self::Tunai => 'Tunai',
            self::Qris => 'QRIS',
            self::Lainnya => 'Lainnya',
        };
    }
}
