<?php

namespace App\Http\Controllers\Admin;

use App\Enums\CustomRequestApproval;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomRequest;
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/** Riwayat pesanan per pelanggan (US-27). */
class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $q = mb_substr(trim($request->string('q')->toString()), 0, 100);
        $q = $q === '' ? null : $q;

        $customers = Customer::query()
            ->withCount('orders')
            ->withSum(['orders as orders_total' => fn (Builder $query) => $query->where('order_status', '!=', OrderStatus::Dibatalkan)], 'total_amount')
            ->withMax('orders as last_order_at', 'created_at')
            ->when($q !== null, function (Builder $query) use ($q): void {
                $like = '%'.addcslashes($q, '%_\\').'%';
                $digits = (string) preg_replace('/\D/', '', $q);

                $query->where(function (Builder $query) use ($like, $digits): void {
                    $query->where('name', 'like', $like);

                    // 0812… dan 62812… menemukan pelanggan yang sama.
                    if (strlen($digits) >= 4) {
                        $query->orWhere('phone', 'like', '%'.Customer::normalizePhone($digits).'%');
                    }
                });
            })
            ->orderByDesc('last_order_at')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/customers/index', [
            'customers' => [
                'data' => $customers->getCollection()->map(fn (Customer $customer): array => [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'phone' => $customer->phone,
                    'ordersCount' => (int) $customer->getAttribute('orders_count'),
                    'ordersTotal' => (int) $customer->getAttribute('orders_total'),
                    'lastOrderAt' => self::isoString($customer->getAttribute('last_order_at')),
                ])->all(),
                'links' => $customers->toArray()['links'],
                'from' => $customers->firstItem(),
                'to' => $customers->lastItem(),
                'total' => $customers->total(),
            ],
            'filters' => ['q' => $q ?? ''],
        ]);
    }

    public function show(Customer $customer): Response
    {
        $customer->load([
            'orders' => fn ($query) => $query->with('items:id,order_id,product_name_snapshot,quantity')->latest()->latest('id'),
            'customRequests' => fn ($query) => $query->latest()->latest('id'),
        ]);

        return Inertia::render('admin/customers/show', [
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'phone' => $customer->phone,
                'email' => $customer->email,
                'notes' => $customer->notes,
                'orders' => $customer->orders->map(function (Order $order) use ($customer): array {
                    // Relasi balik di-set agar OrderController::row() tidak query pelanggan per baris.
                    $order->setRelation('customer', $customer);

                    return OrderController::row($order);
                })->all(),
                'customRequests' => $customer->customRequests->map(fn (CustomRequest $customRequest): array => [
                    'requestNumber' => $customRequest->request_number,
                    'createdAt' => $customRequest->created_at?->toIso8601String(),
                    'bouquetType' => $customRequest->bouquet_type,
                    'budget' => (int) $customRequest->budget,
                    ...self::approval($customRequest->approval_status),
                ])->all(),
            ],
        ]);
    }

    /**
     * @return array{approvalStatus: string, approvalLabel: string}
     */
    private static function approval(mixed $value): array
    {
        $approval = $value instanceof CustomRequestApproval ? $value : CustomRequestApproval::from((string) $value);

        return ['approvalStatus' => $approval->value, 'approvalLabel' => $approval->label()];
    }

    private static function isoString(mixed $value): ?string
    {
        return $value === null ? null : Carbon::parse($value)->toIso8601String();
    }
}
