<?php

namespace App\Models;

use CodeIgniter\Model;

class User extends Model
{
    protected $table = 'users';
    protected $primaryKey = 'id';

    protected $allowedFields = [
        'first_name',
        'last_name',
        'email',
        'gender',
        'telephone',
        'age'
    ];

    protected $useTimestamps = true;

    protected $createdField = 'created_at';
    protected $updatedField = 'updated_at';

    protected $validationRules = [
        'id'         => 'permit_empty|is_natural_no_zero',
        'first_name' => 'required|min_length[1]|max_length[100]',
        'last_name'  => 'required|min_length[1]|max_length[100]',
        'email'      => 'required|valid_email|max_length[150]|is_unique[users.email,id,{id}]',
        'gender'     => 'required|in_list[Male,Female,Other]',
        'telephone'  => 'permit_empty|max_length[20]',
        'age'        => 'required|integer|greater_than[0]|less_than[130]',
    ];

    protected $validationMessages = [
        'email' => [
            'is_unique' => 'This email is already registered.',
        ],
    ];
}