import { FastifyPluginAsyncTypebox, Type } from "@fastify/type-provider-typebox";
import { ErrorSchema, Note, NoteSchema, EmptyResponse } from "../schema.js";
import { HttpError } from "../error.js";
import { pool } from "../db.js";


export const notesRoutes: FastifyPluginAsyncTypebox = async (app) => {
    
    app.get('/', {
        schema: {
            response: {
                200: Type.Array(NoteSchema),
            }
        },
        handler: async (request, reply) => {
            const res = await pool.query('SELECT id, text, created_at FROM notes ORDER BY created_at DESC, id DESC LIMIT 100');
            return reply.status(200).send(res.rows);
        }
    });

    app.get("/:id", {
        schema: {
            response: {
                200: NoteSchema,
            },
            params: Type.Object({
                id: Type.String({format: 'uuid'})
            })
        },
        handler: async (request, reply) => {
            const {id} = request.params;

            const res = await pool.query('SELECT id, text, created_at FROM notes WHERE id=$1', [id]);

            if(res.rows.length === 0) {
                throw new HttpError(404, 'Note not Found');
            }

            return reply.status(200).send(res.rows[0]);
        }
    })

    app.delete("/:id", {
        schema: {
            params: Type.Object({
                id: Type.String({format: 'uuid'})
            }),
            response: {
                204: EmptyResponse,
            }
        },
        handler: async (request, reply) => {
            const {id} = request.params;

            const res = await pool.query('DELETE FROM notes WHERE id=$1', [id]);

            if(res.rowCount === 0) {
                throw new HttpError(404, 'Note not Found');
            }
            return reply.status(204).send(null);
        }
    })

    app.post("/", {
        schema: {
            body: Type.Array(
                Type.Object({
                    text: Type.String({minLength: 1, maxLength: 1000}),
                    user_id: Type.String({format: 'uuid'})
                }),
                {minItems: 1, maxItems: 100}
            ),
            response: {
                201: Type.Array(NoteSchema),
            }
        },
        handler: async(request, reply) => {
            const {body} = request;

            const res = await pool.query('INSERT INTO notes (text, user_id) SELECT * FROM UNNEST($1::text[], $2::uuid[]) RETURNING id, text, created_at', [body.map(({text}) => text), body.map(({user_id}) => user_id)]);
            
            const newNotes = res.rows;

            return reply.status(201).send(newNotes);
        }
    })
}