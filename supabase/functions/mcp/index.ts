import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@^2.0.0'
import { pipeline } from 'npm:@supabase/middleware@1'
import { withOAuthProtectedResource, withSupabase } from 'npm:@supabase/server@1'
import { z } from 'npm:zod@^4.3.6'

Deno.serve(
  pipeline(
    [withOAuthProtectedResource(), withSupabase({ auth: 'user' })],
    async (request, { supabase }) => {
      const handler = createMcpHandler(() => {
        const server = new McpServer({ name: 'Interview Atlas', version: '1.0.0' })

        server.registerTool(
          'add_interview_question',
          {
            title: 'Add an interview question',
            description: 'Save a technical interview question to the signed-in user’s Interview Atlas. Use only when the user explicitly asks to add or save a question. Map LEVEL 1 to basic, LEVEL 2 to intermediate, and LEVEL 3 to advanced. Include a clear explanation and a concrete real-world example when available.',
            inputSchema: z.object({
              level: z.enum(['basic', 'intermediate', 'advanced']),
              topic: z.string().max(100).default('その他'),
              tags: z.array(z.string().max(50)).max(20).default([]),
              title: z.string().trim().min(1).max(2000),
              answer: z.string().trim().min(1).max(20000),
              practice: z.string().max(20000).default(''),
            }),
            annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
          },
          async ({ level, topic, tags, title, answer, practice }) => {
            const { data, error } = await supabase
              .from('questions')
              .insert({
                id: crypto.randomUUID(),
                level,
                topic: topic.trim() || 'その他',
                tags: tags.map((tag) => tag.trim()).filter(Boolean),
                title: title.trim(),
                answer: answer.trim(),
                practice: practice.trim(),
              })
              .select('id, level, title')
              .single()

            if (error) throw new Error(`問題を登録できませんでした: ${error.message}`)
            return { content: [{ type: 'text', text: `登録しました（${data.level}）: ${data.title}` }], structuredContent: data }
          },
        )

        return server
      })

      return handler.fetch(request)
    },
  ),
)
