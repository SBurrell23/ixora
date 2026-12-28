"""Run by tools/build-assets.mjs. Usage: blender --background --python build.py -- <project root> <pack>"""
import sys, os, traceback
args = sys.argv[sys.argv.index('--') + 1:]
root, name = args[0].replace('\\', '/'), args[1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
try:
    import lowpoly
    lowpoly.reset()
    __import__(name).make(root)
    print('PACK-OK', name)
except Exception:
    print('PACK-ERROR', name); traceback.print_exc(file=sys.stdout)
