import { test } from "node:test"
import assert from "node:assert/strict"
import { createTaskStore, summarize, STORAGE_KEY } from "../app/actions/tasks.ts"
const makeStorage = () => {
  const map = new Map<string,string>()
  return { getItem: (key:string)=>map.get(key) ?? null, setItem: (key:string,value:string)=>map.set(key,value) }
}
test("create, reload, update, delete and clear local tasks", () => {
  const storage = makeStorage(), a = createTaskStore(storage)
  const task = a.create({taskSummary:"  Synthetic review  "})
  const b = createTaskStore(storage)
  assert.equal(b.list()[0].taskSummary,"Synthetic review")
  b.update(task.id,{progress:"Completed",actualCompletionDate:"2026-12-01"})
  assert.equal(a.list()[0].progress,"Completed")
  b.delete(task.id); assert.deepEqual(a.list(),[])
  a.create({taskSummary:"Synthetic second"}); b.clear(); assert.deepEqual(a.list(),[])
})
test("separate tab stores do not leak or change each other's tasks", () => {
  const a=createTaskStore(makeStorage()), b=createTaskStore(makeStorage())
  const task=a.create({taskSummary:"Synthetic A"})
  assert.deepEqual(b.list(),[])
  assert.throws(()=>b.update(task.id,{taskSummary:"Wrong tab"}))
  assert.throws(()=>b.delete(task.id))
  assert.equal(a.list()[0].taskSummary,"Synthetic A")
})
test("reject invalid input and dates without mutating existing task",()=>{
  const a=createTaskStore(makeStorage()), t=a.create({taskSummary:"Synthetic A"})
  for (const invalid of [{id:t.id},{overdue:true},{taskSummary:" "},{notes:"x".repeat(2001)},{startDate:"2026-02-30"},{startDate:"2026-12-01",expectedCompletionDate:"2026-11-30"},{actualCompletionDate:"2026-12-02"},{progress:"unknown"}]) assert.throws(()=>a.update(t.id,invalid))
  assert.deepEqual(a.list(),[t])
})
test("task limit and corrupted storage fail closed",()=>{
  const s=makeStorage(), a=createTaskStore(s)
  for(let i=0;i<100;i++) a.create({taskSummary:"Synthetic "+i})
  assert.throws(()=>a.create({taskSummary:"Overflow"})); assert.equal(a.list().length,100)
  s.setItem(STORAGE_KEY,"invalid JSON"); assert.throws(()=>a.list()); assert.throws(()=>a.create({taskSummary:"No silent reset"}))
  a.clear(); assert.deepEqual(a.list(),[])
})
test("failed storage writes never succeed",()=>{
  const a=createTaskStore({getItem:()=>null,setItem:()=>{throw Error("quota")}})
  assert.throws(()=>a.create({taskSummary:"Synthetic"}),/quota/)
})
test("analytics distinguish overdue, completed and unknown status; safe assignee name",()=>{
  const a=createTaskStore(makeStorage())
  a.create({taskSummary:"A",assignee:"__proto__",expectedCompletionDate:"2026-11-01",important:true})
  a.create({taskSummary:"B",assignee:"__proto__",progress:"Completed",expectedCompletionDate:"2026-11-01"})
  a.create({taskSummary:"C",progress:"Completed",expectedCompletionDate:"2026-11-01",actualCompletionDate:"2026-11-02"})
  a.create({taskSummary:"D",progress:null})
  const data=summarize(a.list(),"2026-12-01")
  assert.deepEqual(data.metrics,{total:4,completed:2,inProgress:0,notStarted:2,important:1,overdue:2})
  assert.equal(data.workloadData[0].assignee,"__proto__")
  assert.equal(data.workloadData[0].total,2)
  assert.equal(data.progressData.reduce((n,t)=>n+t.value,0),4)
})
