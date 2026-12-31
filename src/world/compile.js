/*
 * A vertex and a fragment shader, linked. The browser compiles them in the background; asking for
 * `at` (each uniform's place, by name) is what waits for the result, so that only happens on first use.
 */
export const compile = (gl, vertex, fragment) => {
  gl.getExtension('KHR_parallel_shader_compile');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'at');
  gl.bindAttribLocation(program, 1, 'on');
  gl.linkProgram(program);
  let at = null;
  return {
    program,
    get at() {
      if (at) return at;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const why = gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n');
        throw new Error(`Shader: ${gl.getProgramInfoLog(program)} ${why}`);
      }
      at = {};
      for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
        const { name } = gl.getActiveUniform(program, i);
        at[name] = gl.getUniformLocation(program, name);
      }
      return at;
    },
    /* Whether using it now would keep anybody waiting. */
    get ready() {
      return !!at || !gl.getExtension('KHR_parallel_shader_compile') || gl.getProgramParameter(program, 0x91b1);
    },
  };
};
