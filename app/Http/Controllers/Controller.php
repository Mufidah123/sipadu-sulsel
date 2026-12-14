<?php

namespace App\Http\Controllers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

abstract class Controller
{
    protected function hapus(Model $data)
    {
        try {
            $data->delete();
        } catch (QueryException) {
            throw ValidationException::withMessages(['hapus' => 'Data masih dipakai, tidak bisa dihapus.']);
        }

        return back();
    }
}
