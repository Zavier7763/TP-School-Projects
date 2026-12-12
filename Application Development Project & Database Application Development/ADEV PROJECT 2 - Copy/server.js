var express = require("express");
var db = require("./db-connections");
var app = express();

app.use(express.json());

app.use(express.static("./public"));

app.route('/vending_machine').get(function (req, res, next) {
    var sql = `select 
    vending_machine_id, vendor_name,
    school, block, floor, 
    status_name,
    group_concat(payment_name separator ', ') as payment_methods
    from vending_machine.vending_machine 
    join vending_machine.location 
    on vending_machine.location_id = location.location_id
    join vending_machine.status  
    on vending_machine.status_id = status.status_id
    join vending_machine.vending_payment  
    on vending_machine.vending_machine_id = vending_payment.vending_id
    join vending_machine.payment_method 
    on vending_payment.payment_id = payment_method.payment_id
    group by 
    vending_machine_id, vendor_name, 
    school, block, floor, 
    status_name`;

    db.query(sql, function (error, result) {
        if (error) return next(error);
        if (result.length === 0) {
            return res.status(404).json({ message: "No vending machines found." });
        }
        res.status(200).json(result);
    });
});

app.route('/low_stock').get(function (req, res, next) {
    var sql = `select item_name, item_quantity from vending_machine.item 
    where item_quantity < 5 and item_quantity != 0`;

    db.query(sql, function (error, result) {
        if (error) return next(error);
        if (result.length === 0) {
            return res.status(200).json({ message: "No low-stock items found." });
        }
        res.status(200).json(result);
    });
});

app.route('/display_block_options').get(function (req, res, next) {
    const sql = `select distinct block 
    from vending_machine.location 
    order by block`;

    db.query(sql, function (error, results) {
        if (error) return next(error);
        if (results.length === 0) {
            return res.status(404).json({ message: "No blocks found." });
        }
        res.status(200).json(results);
    });
});

app.route('/vending_machines_by_block/:block').get(function (req, res, next) {
    const block = req.params.block;

    const checkBlockSql = `select 1 from vending_machine.location where block = ?`;

    db.query(checkBlockSql, [block], function (checkError, checkResult) {
        if (checkError) return next(checkError);

        if (checkResult.length === 0) {
            return res.status(404).json({ 
                message: `Block ${block} does not exist.` 
            });
        }

        const sql = `select 
        vending_machine_id, vendor_name, 
        school, block, floor, 
        status_name, 
        group_concat(payment_method.payment_name SEPARATOR ', ') as payment_methods
        from vending_machine.vending_machine
        join vending_machine.location 
        on vending_machine.location_id = location.location_id
        join vending_machine.status 
        on vending_machine.status_id = status.status_id
        join vending_machine.vending_payment 
        on vending_machine.vending_machine_id = vending_payment.vending_id
        join vending_machine.payment_method 
        on vending_payment.payment_id = payment_method.payment_id
        where location.block = ?
        group by 
        vending_machine_id, vendor_name, 
        school, block, floor, 
        status_name`;

        db.query(sql, [block], function (error, results) {
            if (error) return next(error);
            if (results.length === 0) {
                return res.status(404).json({ message: `No vending machines found for block: ${block}` });
            }
            res.status(200).json(results);
        });
    });
});


app.route('/vending_machine_location/:vending_machine_id').get(function (req, res, next) {
    const vending_machine_id = parseInt(req.params.vending_machine_id, 10);
    if (isNaN(vending_machine_id)) {
        return res.status(400).json({ 
            message: "Invalid vending machine ID.", 
            details: "The vending_machine_id must be a valid integer." 
        });
    }

    var sql = `select school, block, floor
    from vending_machine.vending_machine
    join vending_machine.location
    on vending_machine.location_id = location.location_id
    where vending_machine_id = ?`;

    db.query(sql, [vending_machine_id], function (error, result) {
        if (error) return next(error);
        if (result.length === 0) {
            return res.status(404).json({ message: `No location found for vending_machine_id: ${vending_machine_id}` });
        }
        res.status(200).json(result);
    });
});

app.route('/vending_machine_items/:vending_machine_id').get(function (req, res, next) {
    const vending_machine_id = parseInt(req.params.vending_machine_id, 10);

    if (isNaN(vending_machine_id)) {
        return res.status(400).json({ 
            message: "Invalid vending machine ID.", 
            details: "The vending_machine_id must be a valid integer." 
        });
    }

    const checkSql = `select 1 from vending_machine.vending_machine where vending_machine_id = ?`;
    db.query(checkSql, [vending_machine_id], function (checkError, checkResult) {
        if (checkError) return next(checkError);
        if (checkResult.length === 0) {
            return res.status(404).json({ 
                message: `Vending machine with ID ${vending_machine_id} does not exist.` 
            });
        }

        const sql = `select 
        item_name, item_cost, item_image,
        case when vending_machine_id = ${vending_machine_id} then 
            case when availability = 1 then 'Available' 
                else 'Out of Stock' 
                    end 
                else 'Out of Stock'
            end as availability
        from vending_machine.item
        left join vending_machine.vending_item
        on item.item_id = vending_item.item_id
        and vending_machine_id = ${vending_machine_id}
        group by item_name, item_cost, item_image, availability, vending_machine_id`;

        db.query(sql, [vending_machine_id, vending_machine_id], function (error, result) {
            if (error) return next(error);
            res.status(200).json(result);
        });
    });    
});

app.route('/display_existing_items').get(function (req, res, next) {
    var sql = `select item_id, item_name, item_cost, 
    case when availability = 1 then 'Available' else 'Out of Stock' end as availability, 
    item_quantity from vending_machine.item`;

    db.query(sql, function (error, result) {
        if (error) {
            console.error("Database error:", error.message);
            return res.status(500).json({ 
                message: "Error fetching existing items from the database.", 
                error: error.message 
            });
        }
        if (result.length === 0) {
            return res.status(404).json({ 
                message: "No items found in the vending machine database." 
            });
        }
        res.status(200).json(result);
    });
});

app.route('/display_edit_item/:item_id').get(function (req, res, next) {
    const item_id = parseInt(req.params.item_id, 10);

    if (isNaN(item_id)) {
        return res.status(400).json({ 
            message: "Invalid item_id.", 
            details: "The item_id must be a valid integer." 
        });
    }
    var sql = `select * from vending_machine.item where item_id = ?`;
    var parameters = [req.params.item_id];

    db.query(sql, parameters, function (error, result) {
        if (error) {
            console.error("Database error:", error.message);
            return res.status(500).json({ 
                message: "Error fetching item details from the database.", 
                error: error.message 
            });
        }

        if (result.length === 0) {
            return res.status(404).json({ 
                message: `Item with ID ${item_id} not found.` 
            });
        }

        res.status(200).json(result[0]);
    });
});

app.route('/display_manage_quantity/:item_id').get(function (req, res, next) {
    const item_id = parseInt(req.params.item_id, 10);
    if (isNaN(item_id)) {
        return res.status(400).json({ 
            message: "Invalid item ID.", 
            details: "The item_id must be a valid integer." 
        });
    }

    const checkSql = `select 1 from vending_machine.item where item_id = ?`;
    db.query(checkSql, [item_id], function (checkError, checkResult) {
        if (checkError) return next(checkError);

        if (checkResult.length === 0) {
            return res.status(404).json({ 
                message: `Item with ID ${item_id} does not exist.` 
            });
        }
        
        const sql = `select 
        school, block, floor, 
        item_name, vending_machine.vending_machine_id, item.item_id, 
        coalesce(count(vending_item_id), 0) as quantity 
        from vending_machine.vending_machine 
        join vending_machine.location 
        on vending_machine.location_id = location.location_id 
        left join vending_machine.vending_item 
        on vending_machine.vending_machine_id = vending_item.vending_machine_id 
        and vending_item.item_id = ${item_id} 
        left join vending_machine.item 
        on item.item_id = ${item_id} 
        group by 
        vending_machine.vending_machine_id, item.item_id, 
        school, block, floor, 
        item_name`;

        db.query(sql, [item_id, item_id], function (error, results) {
            if (error) return next(error);
            res.status(200).json(results);
        });
    });
});

app.route('/add_item').post(function (req, res, next) {
    const { item_name, item_cost, item_image, availability, item_quantity } = req.body;

    if (!item_name || typeof item_name !== "string" || item_name.trim().length === 0) {
        return res.status(400).json({ 
            message: "Invalid item_name.", 
            details: "item_name must be a non-empty string." 
        });
    }
    if (isNaN(item_cost) || item_cost <= 0) {
        return res.status(400).json({ 
            message: "Invalid item_cost.", 
            details: "item_cost must be a positive number." 
        });
    }
    if (!item_image || typeof item_image !== "string" || item_image.trim().length === 0) {
        return res.status(400).json({ 
            message: "Invalid item_image.", 
            details: "item_image must be a valid non-empty string (e.g., image path or URL)." 
        });
    }
    if (![0, 1].includes(Number(availability))) {
        return res.status(400).json({ 
            message: "Invalid availability.", 
            details: "availability must be either 0 (Out of Stock) or 1 (Available)." 
        });
    }
    if (isNaN(item_quantity) || item_quantity < 0) {
        return res.status(400).json({ 
            message: "Invalid item_quantity.", 
            details: "item_quantity must be a non-negative number." 
        });
    }

    var sql = `insert into vending_machine.item 
    (item_name, item_cost, item_image, availability, item_quantity) 
    values (?, ?, ?, ?, ?)`;

    var parameters = [
    req.body.item_name, 
    req.body.item_cost, 
    req.body.item_image, 
    req.body.availability, 
    req.body.item_quantity
    ];

    db.query(sql, parameters, function (error, result) {
        if (error) {
            console.error("Database error:", error.message);
            return res.status(500).json({ 
                message: "Error adding the item to the database.", 
                error: error.message 
            });
        }
        res.status(201).json({ 
            message: "Item added successfully.", 
            result 
        });
    });
    
})

app.route('/edit_item').put(function (req, res) {
    const { item_id, item_name, item_cost, item_image, availability, item_quantity } = req.body;

    if (!item_id || isNaN(item_id)) {
        return res.status(400).json({ 
            message: "Invalid item_id.", 
            details: "item_id must be a valid number and is required for editing an item." 
        });
    }
    if (!item_name || typeof item_name !== "string" || item_name.trim().length === 0) {
        return res.status(400).json({ 
            message: "Invalid item_name.", 
            details: "item_name must be a non-empty string." 
        });
    }
    if (isNaN(item_cost) || item_cost <= 0) {
        return res.status(400).json({ 
            message: "Invalid item_cost.", 
            details: "item_cost must be a positive number." 
        });
    }
    if (!item_image || typeof item_image !== "string" || item_image.trim().length === 0) {
        return res.status(400).json({ 
            message: "Invalid item_image.", 
            details: "item_image must be a valid non-empty string (e.g., image path or URL)." 
        });
    }
    if (![0, 1].includes(Number(availability))) {
        return res.status(400).json({ 
            message: "Invalid availability.", 
            details: "availability must be either 0 (Out of Stock) or 1 (Available)." 
        });
    }
    if (isNaN(item_quantity) || item_quantity < 0) {
        return res.status(400).json({ 
            message: "Invalid item_quantity.", 
            details: "item_quantity must be a non-negative number." 
        });
    }

    var sql = `update vending_machine.item
    set item_name = ?, item_cost = ?, item_image = ?, availability = ?, item_quantity = ?
    where item_id = ?`;

    var parameters = [item_name, item_cost, item_image, availability, item_quantity, item_id];

    db.query(sql, parameters, function (error, result) {
        if (error) {
            console.error("Database error:", error.message);
            return res.status(500).json({ 
                message: "Error updating the item in the database.", 
                details: error.message 
            });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                message: "Item not found.", 
                details: `No item with item_id: ${item_id} exists in the database.` 
            });
        }
        res.status(200).json({ 
            message: "Item updated successfully.", 
            item_id: item_id, 
            result 
        });
    });
});

app.route('/update_machine_quantity').put(function (req, res) {
    const { vending_machine_id, item_id, new_quantity } = req.body;

    if (!vending_machine_id || !item_id || new_quantity === undefined || isNaN(new_quantity)) {
        return res.status(400).json({
            message: "Invalid input data.",
            details: "Ensure vending_machine_id and item_id are provided as numbers, and new_quantity is a valid non-negative integer.",
        });
    }

    const deleteSql = `delete from vending_machine.vending_item 
     where vending_machine_id = ? and item_id = ?`;

    db.query(deleteSql, [vending_machine_id, item_id], function (deleteError) {
        if (deleteError) {
            console.error(deleteError);
            return res.status(500).json({ message: "Error deleting rows", error: deleteError.sqlMessage });
        }

        if (new_quantity > 0) {
            const max_idSql = `select max(vending_item_id) as max_id from vending_machine.vending_item`;

            db.query(max_idSql, function (max_idError, max_idResult) {
                if (max_idError) {
                    console.error(max_idError);
                    return res.status(500).json({ message: "Error fetching max ID", error: max_idError.sqlMessage });
                }

                let max_id = max_idResult[0].max_id || 0; 
                const values = [];
                for (let i = 0; i < new_quantity; i++) {
                    max_id++;
                    values.push([max_id, vending_machine_id, item_id]);
                }

                const insertSql = `
                insert into vending_machine.vending_item (vending_item_id, vending_machine_id, item_id)
                values ?`;

                db.query(insertSql, [values], function (insertError, result) {
                    if (insertError) {
                        console.error(insertError);
                        return res.status(500).json({ message: "Error adding rows", error: insertError.sqlMessage });
                    }
                    res.status(200).json({ message: `${result.affectedRows} rows updated successfully.` });
                });
            });
        } else {
            res.status(200).json({ message: "Rows deleted successfully. No rows to insert." });
        }
    });
});

app.route('/delete_item/:item_id').delete(function (req, res) {
    const item_id = req.params.item_id;

    var sql = `delete from vending_machine.item where item_id = ?`;

    db.query(sql, [item_id], function (error, result) {
        if (error) {
            console.error("Database error:", error.message);
            return res.status(500).json({
                message: "Error deleting item.",
                details: error.message
            });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Item not found.",
                details: `No item with item_id: ${item_id} exists in the database.`
            });
        }

        res.status(200).json({
            message: "Item deleted successfully."
        });
    });
})

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error("Invalid JSON:", err.message);
        return res.status(400).json({
            message: "Invalid JSON format in request body.",
            details: "Ensure all fields have the correct data types and syntax."
        });
    }
    next(err);
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ 
        message: err.message || "Internal Server Error", 
        error: err.sqlMessage || err.stack 
    });
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 3306;
const HOST = '127.0.0.1';

app.listen(PORT, HOST, () => {
    console.log(`web server running @ http://localhost:${PORT}/`);
});